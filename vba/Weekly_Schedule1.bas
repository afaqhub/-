Attribute VB_Name = "Weekly_Schedule1"
Option Explicit

' =====================================================================
'  WEEKLY SCHEDULE  (v2)
'  Reads the two GENERAL timetable exports (AW + CC) found in the same
'  folder as this workbook, instead of one file per teacher.
'  The output on sheet Weekly_Schedule keeps exactly the same layout.
'
'  Extra sheets created automatically:
'     Import_Settings : NameRules / NameAliases / ReligionCodes tables
'     Import_Report   : rebuilt on every run (files, teachers, alerts...)
' =====================================================================

Private Const SH_SET As String = "Import_Settings"
Private Const SH_REP As String = "Import_Report"
Private Const EXPECTED_LABELS As String = "AW,CC"        ' exports expected every week
Private Const FILE_PATTERN As String = "TimetableClassSchedule"

' ---- lessons read from the exports (parallel arrays) ----
Private m_N As Long
Private m_Lab() As String
Private m_Day() As Long
Private m_Per() As Long
Private m_Cls() As String
Private m_Sub() As String
Private m_Tch() As String
Private m_Rom() As String

' ---- files read ----
Private m_NF As Long
Private m_FName() As String
Private m_FLab() As String
Private m_FWeek() As String
Private m_FStat() As String
Private m_FRead() As Long
Private m_LabOrder As Object

Private m_Alerts As Collection
Private m_LogRows As Collection
Private m_Skipped As Collection
Private m_Times(1 To 9) As String
Private m_PrevT(2 To 5) As String
Private m_TimesBad As String
Private m_Unparsed As Long
Private m_DayLbl(0 To 4) As String
Private m_WeekNote As String

' ---- dictionaries ----
Private dictAllData As Object
Private dictTeacherQuota As Object
Private dictTeacherStatus As Object
Private dictClassCount As Object
Private dictClassQuotaRef As Object
Private dictTeacherFormatCell As Object
Private dictClassFoundSource As Object
Private dictPulseInfo As Object
Private dictTeacherRoom As Object
Private dictTeacherEng As Object
Private dictByNorm As Object
Private dictByTok As Object
Private dictAlias As Object
Private dictRule As Object
Private dictRelig As Object
Private dictClassTeacher As Object
Private dictSysRaw As Object
Private dictSysRel As Object
Private dictSysRooms As Object
Private dictRes As Object
Private dictMeth As Object
Private dictHit As Object
Private dictFuzz As Object
Private dictCnt As Object
Private dictSubj As Object
Private dictOut As Object
Private dictTot As Object
Private dictUnk As Object
Private dictManualCnt As Object
Private dictLabShown As Object
Private dictUncN As Object
Private dictUncS As Object
Private dictOtherWeeks As Object   ' week of exports that did not match the schedule week -> date serial


' =====================================================================
'  MAIN
' =====================================================================
Sub Weekly_Schedule()
    ' --- 1. DECLARATIONS ---
    Dim wsS As Worksheet: Set wsS = ThisWorkbook.Sheets("Settings")
    Dim wsM As Worksheet: Set wsM = ThisWorkbook.Sheets("Weekly_Schedule")
    Dim wsBack As Object: Set wsBack = ActiveSheet
    Dim wsI As Worksheet
    Dim fso As Object: Set fso = CreateObject("Scripting.FileSystemObject")

    ' Tables
    Dim tblTeachers As ListObject: Set tblTeachers = wsS.ListObjects("TeachersTable")
    Dim tblClasses As ListObject: Set tblClasses = wsS.ListObjects("Class_Data")
    Dim tblColors As ListObject: Set tblColors = wsS.ListObjects("ColorRulesTable")
    Dim tblDays As ListObject: Set tblDays = wsS.ListObjects("DaysFormatTable")
    Dim tblManual As ListObject

    Dim i As Long, p As Long, tRow As Long, startR As Long, obsR As Long, qRow As Long
    Dim tNameAr As String, tEng As String, tRoom As String, nk As String, status As String, sysKey As String
    Dim targetDate As String, targetKey As String, cellVal As String, fPath As String, kw As String
    Dim actD As Boolean, normalCellSource As Range
    Dim pulseColIdx As Long, cN As String, cQ As Long, tR As String, oMsg As String
    Dim bgC As Long, clsK As Variant, dIdx As Long, hIdx As Long, rIdx As Long
    Dim nOK As Long, it As Variant
    Dim finalVal As String, checkLines As Variant, clsNameForComment As String
    Dim mCls As String, mDay As String, mPrd As Long, mTch As String, mLoc As String
    Dim dNum As Long, manualCombined As String
    Dim daysArrArabic(0 To 4) As String
    Dim shownTotal As Long, nWith As Long, nActive As Long, nH As Long, nMd As Long
    Dim msg As String, icon As Long, tChg As String

    On Error GoTo MainErr
    Application.ScreenUpdating = False
    Application.StatusBar = "Weekly_Schedule: reading exports..."
    InitState

    ' --- 2. LOADING SETTINGS & DICTIONARIES ---
    pulseColIdx = 3

    ' Teachers (matched by their ENGLISH NAME as written in the system)
    For i = 1 To tblTeachers.ListRows.Count
        tEng = CellTxt(tblTeachers.DataBodyRange(i, 7).Value)
        tNameAr = CellTxt(tblTeachers.DataBodyRange(i, 8).Value)
        status = LCase(CellTxt(tblTeachers.DataBodyRange(i, 10).Value))
        tRoom = CellTxt(tblTeachers.DataBodyRange(i, 5).Value)
        If tEng = "" Then tEng = tNameAr
        If tNameAr = "" Then tNameAr = tEng
        If tNameAr <> "" Then
            dictTeacherStatus(tNameAr) = status
            Set dictTeacherFormatCell(tNameAr) = tblTeachers.DataBodyRange(i, 9)
            If status = "yes" Then
                dictTeacherQuota(tNameAr) = 0
            End If
            dictTeacherRoom(tNameAr) = NormKey(tRoom)
            dictTeacherEng(tNameAr) = tEng
            nk = NormKey(tEng)
            If nk <> "" Then
                If Not dictByNorm.Exists(nk) Then dictByNorm(nk) = tNameAr
            End If
            nk = NormKey(tNameAr)
            If nk <> "" Then
                If Not dictByNorm.Exists(nk) Then dictByNorm(nk) = tNameAr
            End If
            nk = TokKey(tEng)
            If nk <> "" Then
                If Not dictByTok.Exists(nk) Then dictByTok(nk) = tNameAr
            End If
        End If
    Next i

    ' Classes, Quotas and Pulse
    For i = 1 To tblClasses.ListRows.Count
        cN = Trim(tblClasses.DataBodyRange(i, 1).Value)
        If cN <> "" Then
            dictClassQuotaRef(cN) = val(tblClasses.DataBodyRange(i, 5).Value)
            dictPulseInfo(cN) = Trim(tblClasses.DataBodyRange(i, pulseColIdx).Value)
            dictClassTeacher(cN) = Trim(tblClasses.DataBodyRange(i, 4).Value)
        End If
    Next i

    For i = 1 To 5
        daysArrArabic(i - 1) = tblDays.DataBodyRange(i, 2).Value
        m_DayLbl(i - 1) = daysArrArabic(i - 1)
    Next i

    ' Import_Settings sheet (created on first run) : name rules, aliases, religion codes
    Set wsI = EnsureImportSettings()
    LoadImportRules wsI

    ' --- 3. SCANNING THE GENERAL EXPORTS ---
    fPath = ThisWorkbook.Path
    If fPath = "" Then
        MsgBox "Please save the workbook first: the exports are read from its folder.", vbExclamation, "Weekly_Schedule"
        GoTo Cleanup
    End If
    targetDate = Trim(wsM.Range("B3").Text)
    targetKey = WeekKey(targetDate)
    If targetKey = "" Then
        AddAlert "Medium", "Week not readable", "Weekly_Schedule!B3", "The week in B3 could not be read ('" & targetDate & "'), so the week of the exports was NOT verified.", "Check the week date (E1)."
    End If

    GatherAndScan fso, fPath, targetKey
    CompactLessons
    nOK = CountOK()
    If nOK = 0 Then
        ' no export for the week of B3 : if the exports belong to another week, move the week to theirs
        If AdoptExportWeek(wsM, targetKey, targetDate) Then
            targetDate = Trim(wsM.Range("B3").Text)
            targetKey = WeekKey(targetDate)
            ResetScan
            GatherAndScan fso, fPath, targetKey
            CompactLessons
            nOK = CountOK()
        End If
    End If
    If nOK = 0 Then
        MsgBox "No timetable export found for the week:" & vbLf & targetDate & vbLf & vbLf & _
               "Put the AW and CC exports in this folder:" & vbLf & fPath & vbLf & vbLf & _
               FilesSummary() & vbLf & "(The schedule sheet was left untouched.)", vbExclamation, "Weekly_Schedule"
        GoTo Cleanup
    End If

    Application.StatusBar = "Weekly_Schedule: matching teachers..."
    ResolveNames
    AskUnlistedRules wsI
    RouteLessons tblColors
    BuildAlerts targetDate

    ' back to the master workbook / schedule sheet (opening the exports and adding sheets moved the focus)
    On Error Resume Next
    ThisWorkbook.Activate
    wsM.Activate
    On Error GoTo MainErr

    ' --- 4. RESET (only now, when we know there is data to show) ---
    wsM.Range("B6:G2000").Clear
    wsM.Range("B6:G2000").ClearComments
    wsM.Range("I5:M200").Clear
    wsM.Range("B6:G2000").Borders.LineStyle = xlNone

    ' Find "Normal" formatting source
    For i = 1 To tblColors.ListRows.Count
        If LCase(Trim(tblColors.DataBodyRange(i, 1).Value)) = "normal" Then
            Set normalCellSource = tblColors.DataBodyRange(i, 2)
            Exit For
        End If
    Next i

    ' Period times in the header (D5:G5) come from the export
    For p = 2 To 5
        m_PrevT(p) = CellTxt(wsM.Cells(5, p + 2).Value)
        If m_Times(p) <> "" Then wsM.Cells(5, p + 2).Value = m_Times(p)
    Next p

    ' --- 5. LOADING MANUAL SCHEDULE (WITH LOCATION) ---
    On Error Resume Next
    Set tblManual = wsS.ListObjects("Manual_Schedule")
    On Error GoTo MainErr

    If Not tblManual Is Nothing Then
        For i = 1 To tblManual.ListRows.Count
            mCls = Trim(tblManual.DataBodyRange(i, 1).Value)
            mDay = Trim(tblManual.DataBodyRange(i, 2).Value)
            mPrd = val(tblManual.DataBodyRange(i, 3).Value)
            mTch = Trim(tblManual.DataBodyRange(i, 4).Value)
            mLoc = Trim(tblManual.DataBodyRange(i, 5).Value)

            If mDay <> "" And mTch <> "" Then
                dNum = -1
                For dIdx = 0 To 4
                    If daysArrArabic(dIdx) = mDay Then
                        dNum = dIdx
                        Exit For
                    End If
                Next dIdx

                If dNum <> -1 And mPrd >= 2 And mPrd <= 5 Then
                    sysKey = mTch & "|" & dNum & "|" & mPrd
                    manualCombined = mCls
                    If mLoc <> "" Then manualCombined = mCls & vbLf & mLoc
                    If dictAllData.Exists(sysKey) Then
                        dictAllData(sysKey) = dictAllData(sysKey) & vbLf & "--" & vbLf & manualCombined
                    Else
                        dictAllData(sysKey) = manualCombined
                    End If
                    dictClassCount(mCls) = dictClassCount(mCls) + 1
                    dictManualCnt(mTch) = dictManualCnt(mTch) + 1
                End If
            End If
        Next i
    End If

    ' --- 6. BUILD MAIN SCHEDULE ---
    Application.StatusBar = "Weekly_Schedule: building the schedule..."
    tRow = 6
    For dIdx = 0 To 4
        startR = tRow: actD = False
        For i = 1 To tblTeachers.ListRows.Count
            tNameAr = TKey(tblTeachers, i)
            If dictTeacherStatus.Exists(tNameAr) Then
              If dictTeacherStatus(tNameAr) = "yes" Then
                actD = True
                wsM.Cells(tRow, 3).Value = tNameAr
                dictTeacherFormatCell(tNameAr).Copy
                wsM.Cells(tRow, 3).PasteSpecial xlPasteFormats

                For hIdx = 2 To 5
                    sysKey = tNameAr & "|" & dIdx & "|" & hIdx
                    With wsM.Cells(tRow, hIdx + 2)
                        If dictAllData.Exists(sysKey) Then
                            .Value = dictAllData(sysKey)
                            dictTeacherQuota(tNameAr) = dictTeacherQuota(tNameAr) + 1

                            ' --- 1. HANDLING VALUE & RED ALERT ---
                            finalVal = dictAllData(sysKey)
                            If InStr(1, finalVal, "ALERT_RED") > 0 Then
                                .Value = Replace(finalVal, "ALERT_RED" & vbLf, "")
                                .Interior.Color = vbRed
                                .Font.Color = vbWhite
                                .Font.Bold = True
                            Else
                                .Value = finalVal
                                If Not normalCellSource Is Nothing Then
                                    .Interior.Color = normalCellSource.Interior.Color
                                    .Font.Color = normalCellSource.Font.Color
                                End If
                            End If

                            ' --- 2. PULSE COMMENT (EXTRACTING CLASS NAME) ---
                            checkLines = Split(.Value, vbLf)

                            ' Logic: If 2 lines only (Class + Room), take 1st line (Index 0)
                            If UBound(checkLines) = 1 Then
                                clsNameForComment = Trim(checkLines(0))
                            ElseIf UBound(checkLines) >= 2 Then
                                clsNameForComment = Trim(checkLines(1))
                            Else
                                clsNameForComment = Trim(checkLines(0))
                            End If

                            If dictPulseInfo.Exists(clsNameForComment) Then
                                If dictPulseInfo(clsNameForComment) <> "" Then
                                    .ClearComments
                                    .AddComment dictPulseInfo(clsNameForComment)
                                    .Comment.Visible = True
                                    .Comment.Shape.TextFrame.AutoSize = True
                                End If
                            End If

                            ' --- 3. COLOR RULES (ONLY IF NOT RED ALERT) ---
                            If InStr(1, finalVal, "ALERT_RED") = 0 Then
                                For rIdx = 1 To tblColors.ListRows.Count
                                    kw = Trim(tblColors.DataBodyRange(rIdx, 1).Value)
                                    If kw <> "" And LCase(kw) <> "normal" Then
                                        If InStr(1, .Value, kw, vbTextCompare) > 0 Then
                                            With tblColors.DataBodyRange(rIdx, 2)
                                                wsM.Cells(tRow, hIdx + 2).Interior.Color = .Interior.Color
                                                wsM.Cells(tRow, hIdx + 2).Font.Color = .Font.Color
                                                wsM.Cells(tRow, hIdx + 2).Font.Bold = .Font.Bold
                                            End With
                                            Exit For
                                        End If
                                    End If
                                Next rIdx
                            End If
                        Else
                            .Interior.ColorIndex = xlNone
                        End If
                        .VerticalAlignment = xlCenter
                        .HorizontalAlignment = xlCenter
                        .Borders.LineStyle = xlContinuous
                        .WrapText = True
                    End With
                Next hIdx
                tRow = tRow + 1
              End If
            End If
        Next i

        If actD Then
            wsM.Cells(startR, 2).Value = daysArrArabic(dIdx)
            tblDays.DataBodyRange(dIdx + 1, 3).Copy
            wsM.Cells(startR, 2).PasteSpecial xlPasteFormats
            With wsM.Range(wsM.Cells(startR, 2), wsM.Cells(tRow - 1, 2))
                .Merge
                .VerticalAlignment = xlCenter
                .HorizontalAlignment = xlCenter
                .BorderAround xlContinuous, xlMedium
            End With
            wsM.Range(wsM.Cells(startR, 3), wsM.Cells(tRow - 1, 7)).BorderAround xlContinuous, xlMedium
            wsM.Range(wsM.Cells(startR, 3), wsM.Cells(tRow - 1, 3)).BorderAround xlContinuous, xlThick
        End If
    Next dIdx

    ' --- 7. OBSERVATIONS LOG ---
    wsM.Range("L5:M5").Value = Array("Class", "Observation Log")
    wsM.Range("L5:M5").Interior.Color = RGB(31, 78, 120)
    wsM.Range("L5:M5").Font.Color = vbWhite
    wsM.Range("L5:M5").HorizontalAlignment = xlCenter
    wsM.Range("L5:M5").VerticalAlignment = xlCenter
    obsR = 6
    For i = 1 To tblClasses.ListRows.Count
        cN = Trim(tblClasses.DataBodyRange(i, 1).Value)
        cQ = val(tblClasses.DataBodyRange(i, 5).Value)
        tR = Trim(tblClasses.DataBodyRange(i, 4).Value)
        oMsg = "": bgC = -1

        If cN <> "" Then
            If dictTeacherStatus.Exists(tR) Then
                If dictTeacherStatus(tR) = "no" Then
                    oMsg = "Teacher Unavailable (No) [" & tR & "]"
                    bgC = RGB(220, 220, 220)
                End If
            End If

            If oMsg = "" Then
                If dictClassCount.Exists(cN) Then
                    If dictClassFoundSource(cN) <> tR Then
                        oMsg = "Teacher Mismatch [" & tR & "]"
                        bgC = RGB(255, 204, 0)
                    ElseIf cQ = 0 Then
                        oMsg = "Found in System (0 In Plan) [" & tR & "]"
                        bgC = RGB(255, 235, 156)
                    ElseIf dictClassCount(cN) <> cQ Then
                        oMsg = "Check Lessons Plan (" & dictClassCount(cN) & "/" & cQ & ") [" & tR & "]"
                        bgC = RGB(255, 199, 206)
                    End If
                ElseIf cQ > 0 Then
                    oMsg = "Not in Schedule [" & tR & "]"
                    bgC = RGB(255, 150, 150)
                End If
            End If

            If oMsg <> "" Then
                wsM.Cells(obsR, 12).Value = cN
                wsM.Cells(obsR, 13).Value = oMsg
                wsM.Cells(obsR, 13).Interior.Color = bgC
                wsM.Range("L" & obsR & ":M" & obsR).Borders.LineStyle = xlContinuous
                obsR = obsR + 1
            End If
        End If
    Next i

    For Each clsK In dictClassFoundSource.Keys
        If Not dictClassQuotaRef.Exists(clsK) Then
            wsM.Cells(obsR, 12).Value = clsK
            wsM.Cells(obsR, 13).Value = "New/Unknown Class [" & dictClassFoundSource(clsK) & "]"
            wsM.Cells(obsR, 13).Interior.Color = RGB(198, 239, 206)
            wsM.Range("L" & obsR & ":M" & obsR).Borders.LineStyle = xlContinuous
            obsR = obsR + 1
        End If
    Next clsK

    ' import notes (shared names, similar names, missing exports ...) - details are in Import_Report
    For Each it In m_LogRows
        wsM.Cells(obsR, 12).Value = it(0)
        wsM.Cells(obsR, 13).Value = it(1)
        wsM.Cells(obsR, 13).Interior.Color = it(2)
        wsM.Range("L" & obsR & ":M" & obsR).Borders.LineStyle = xlContinuous
        obsR = obsR + 1
    Next it

    ' --- 8. TEACHER COUNTER ---
    wsM.Range("I5:J5").Value = Array("Teacher", "Count")
    wsM.Range("I5:J5").Interior.Color = RGB(31, 78, 120)
    wsM.Range("I5:J5").Font.Color = vbWhite
    wsM.Range("I5:J5").HorizontalAlignment = xlCenter
    wsM.Range("I5:J5").VerticalAlignment = xlCenter
    qRow = 6
    For i = 1 To tblTeachers.ListRows.Count
        tNameAr = TKey(tblTeachers, i)
        If dictTeacherStatus.Exists(tNameAr) Then
          If dictTeacherStatus(tNameAr) = "yes" Then
            wsM.Cells(qRow, 9).Value = tNameAr
            dictTeacherFormatCell(tNameAr).Copy
            wsM.Cells(qRow, 9).PasteSpecial xlPasteFormats
            wsM.Cells(qRow, 10).Value = dictTeacherQuota(tNameAr)
            wsM.Range("I" & qRow & ":J" & qRow).Borders.LineStyle = xlContinuous
            qRow = qRow + 1
          End If
        End If
    Next i

    ' --- 9. FINAL TOUCHES & AUTO-FIT ---
    wsM.Range("C6:G" & tRow).ReadingOrder = xlLTR
    wsM.Range("C6:C" & tRow).Font.Bold = True
    With wsM.Range("I6:M200")
        .HorizontalAlignment = xlCenter
        .VerticalAlignment = xlCenter
    End With

    wsM.Columns("B:M").AutoFit
    wsM.Rows("6:" & tRow).AutoFit
    Application.CutCopyMode = False

    ' --- 10. IMPORT REPORT (new sheet, rebuilt every run) ---
    Application.StatusBar = "Weekly_Schedule: building the report..."
    BuildImportReport wsM, tblTeachers, targetDate

    ' --- 11. SUMMARY ---
    For Each it In m_Alerts
        If it(0) = "High" Then nH = nH + 1
        If it(0) = "Medium" Then nMd = nMd + 1
    Next it
    For Each clsK In dictLabShown.Keys
        shownTotal = shownTotal + dictLabShown(clsK)
    Next clsK
    For Each clsK In dictTeacherQuota.Keys
        nActive = nActive + 1
        If dictTeacherQuota(clsK) > 0 Then nWith = nWith + 1
    Next clsK
    msg = "Schedule built for " & targetDate & vbLf & _
          shownTotal & " lessons from exports (" & JoinLabels() & ") for " & nWith & " of " & nActive & " active teachers."
    If m_WeekNote <> "" Then msg = msg & vbLf & m_WeekNote
    For p = 2 To 5
        If m_Times(p) <> "" And m_Times(p) <> m_PrevT(p) Then tChg = tChg & "P" & p & " "
    Next p
    If tChg <> "" Then msg = msg & vbLf & "Period times updated in D5:G5: " & Trim(tChg)
    If nH + nMd > 0 Then
        msg = msg & vbLf & vbLf & "Attention: " & nH & " high, " & nMd & " medium." & vbLf & _
              "See the Observation Log (columns L:M) and the sheet " & SH_REP & "."
        icon = vbExclamation
    Else
        msg = msg & vbLf & vbLf & "No issues found."
        icon = vbInformation
    End If
    Application.ScreenUpdating = True
    Application.StatusBar = False
    On Error Resume Next
    wsBack.Activate
    On Error GoTo MainErr
    MsgBox msg, icon, "Weekly_Schedule"

Cleanup:
    Application.ScreenUpdating = True
    Application.StatusBar = False
    Application.DisplayAlerts = True
    On Error Resume Next
    wsBack.Activate
    Exit Sub

MainErr:
    Application.ScreenUpdating = True
    Application.StatusBar = False
    Application.DisplayAlerts = True
    MsgBox "Weekly_Schedule stopped: " & Err.Description & " (error " & Err.Number & ")", vbCritical, "Weekly_Schedule"
End Sub


' =====================================================================
'  STATE / SMALL HELPERS
' =====================================================================
Private Function NewDict() As Object
    Set NewDict = CreateObject("Scripting.Dictionary")
End Function

Private Sub InitState()
    Set dictAllData = NewDict()
    Set dictTeacherQuota = NewDict()
    Set dictTeacherStatus = NewDict()
    Set dictClassCount = NewDict()
    Set dictClassQuotaRef = NewDict()
    Set dictTeacherFormatCell = NewDict()
    Set dictClassFoundSource = NewDict()
    Set dictPulseInfo = NewDict()
    Set dictTeacherRoom = NewDict()
    Set dictTeacherEng = NewDict()
    Set dictByNorm = NewDict()
    Set dictByTok = NewDict()
    Set dictAlias = NewDict()
    Set dictRule = NewDict()
    Set dictRelig = NewDict()
    Set dictClassTeacher = NewDict()
    Set dictSysRaw = NewDict()
    Set dictSysRel = NewDict()
    Set dictSysRooms = NewDict()
    Set dictRes = NewDict()
    Set dictMeth = NewDict()
    Set dictHit = NewDict()
    Set dictFuzz = NewDict()
    Set dictCnt = NewDict()
    Set dictSubj = NewDict()
    Set dictOut = NewDict()
    Set dictTot = NewDict()
    Set dictUnk = NewDict()
    Set dictManualCnt = NewDict()
    Set dictLabShown = NewDict()
    Set dictUncN = NewDict()
    Set dictUncS = NewDict()
    Set m_LabOrder = NewDict()
    Set dictOtherWeeks = NewDict()

    m_N = 0
    ReDim m_Lab(1 To 2000)
    ReDim m_Day(1 To 2000)
    ReDim m_Per(1 To 2000)
    ReDim m_Cls(1 To 2000)
    ReDim m_Sub(1 To 2000)
    ReDim m_Tch(1 To 2000)
    ReDim m_Rom(1 To 2000)

    m_NF = 0
    ReDim m_FName(1 To 100)
    ReDim m_FLab(1 To 100)
    ReDim m_FWeek(1 To 100)
    ReDim m_FStat(1 To 100)
    ReDim m_FRead(1 To 100)

    Set m_Alerts = New Collection
    Set m_LogRows = New Collection
    Set m_Skipped = New Collection

    Dim i As Long
    For i = 1 To 9
        m_Times(i) = ""
    Next i
    For i = 2 To 5
        m_PrevT(i) = ""
    Next i
    m_TimesBad = ""
    m_Unparsed = 0
    m_WeekNote = ""
End Sub

Private Function CellTxt(ByVal x As Variant) As String
    Dim s As String
    If IsError(x) Then Exit Function
    If IsNull(x) Then Exit Function
    If IsEmpty(x) Then Exit Function
    s = CStr(x)
    s = Replace(s, ChrW(160), " ")
    CellTxt = Trim$(s)
End Function

' Name shown in the schedule for row i of TeachersTable (Arabic-name column, else the English one)
Private Function TKey(tbl As ListObject, ByVal i As Long) As String
    Dim s As String
    s = CellTxt(tbl.DataBodyRange(i, 8).Value)
    If s = "" Then s = CellTxt(tbl.DataBodyRange(i, 7).Value)
    TKey = s
End Function

' Lower-case letters/digits only: "Al-Ghamdi Ahmed" = "Al Ghamdi Ahmed" = "AlGhamdi Ahmed"
Private Function NormKey(ByVal s As String) As String
    Dim i As Long, ch As String, o As String, a As Long
    s = LCase$(s)
    For i = 1 To Len(s)
        ch = Mid$(s, i, 1)
        a = AscW(ch)
        If (a >= 97 And a <= 122) Or (a >= 48 And a <= 57) Then
            o = o & ch
        ElseIf a < 0 Or a > 255 Then
            o = o & ch
        End If
    Next i
    NormKey = o
End Function

' Same, but the words are sorted: "Khalid Al Zahrani" = "Al Zahrani Khalid"
Private Function TokKey(ByVal s As String) As String
    Dim i As Long, j As Long, ch As String, a As Long, cur As String
    Dim toks(1 To 30) As String, n As Long, tmp As String, o As String
    s = LCase$(s) & " "
    For i = 1 To Len(s)
        ch = Mid$(s, i, 1)
        a = AscW(ch)
        If (a >= 97 And a <= 122) Or (a >= 48 And a <= 57) Or a < 0 Or a > 255 Then
            cur = cur & ch
        Else
            If cur <> "" Then
                If n < 30 Then
                    n = n + 1
                    toks(n) = cur
                End If
                cur = ""
            End If
        End If
    Next i
    For i = 1 To n - 1
        For j = i + 1 To n
            If toks(j) < toks(i) Then
                tmp = toks(i): toks(i) = toks(j): toks(j) = tmp
            End If
        Next j
    Next i
    For i = 1 To n
        o = o & toks(i)
    Next i
    TokKey = o
End Function

' Edit distance (stops early once it is above maxD)
Private Function Lev(ByVal a As String, ByVal b As String, ByVal maxD As Long) As Long
    Dim la As Long, lb As Long, i As Long, j As Long, cost As Long, best As Long
    Dim prv() As Long, cur() As Long
    la = Len(a): lb = Len(b)
    If Abs(la - lb) > maxD Then
        Lev = maxD + 1
        Exit Function
    End If
    ReDim prv(0 To lb)
    ReDim cur(0 To lb)
    For j = 0 To lb
        prv(j) = j
    Next j
    For i = 1 To la
        cur(0) = i
        best = cur(0)
        For j = 1 To lb
            If Mid$(a, i, 1) = Mid$(b, j, 1) Then
                cost = 0
            Else
                cost = 1
            End If
            cur(j) = prv(j) + 1
            If cur(j - 1) + 1 < cur(j) Then cur(j) = cur(j - 1) + 1
            If prv(j - 1) + cost < cur(j) Then cur(j) = prv(j - 1) + cost
            If cur(j) < best Then best = cur(j)
        Next j
        If best > maxD Then
            Lev = maxD + 1
            Exit Function
        End If
        For j = 0 To lb
            prv(j) = cur(j)
        Next j
    Next i
    Lev = prv(lb)
End Function

Private Function DayIdx(ByVal s As String) As Long
    Select Case LCase$(Left$(Trim$(s), 3))
        Case "sun": DayIdx = 0
        Case "mon": DayIdx = 1
        Case "tue": DayIdx = 2
        Case "wed": DayIdx = 3
        Case "thu": DayIdx = 4
        Case "fri": DayIdx = 5
        Case "sat": DayIdx = 6
        Case Else: DayIdx = -1
    End Select
End Function

' "From 11/29/2026 To 12/3/2026"  ->  "11/29/2026"  (no leading zeros) ; "" if it cannot be read
Private Function WeekKey(ByVal t As String) As String
    Dim p As Long, q As Long, s As String, a() As String
    p = InStr(1, t, "from", vbTextCompare)
    If p = 0 Then Exit Function
    s = Mid$(t, p + 4)
    q = InStr(1, s, " to", vbTextCompare)
    If q > 0 Then s = Left$(s, q - 1)
    s = Trim$(s)
    a = Split(s, "/")
    If UBound(a) <> 2 Then Exit Function
    If Not (IsNumeric(a(0)) And IsNumeric(a(1)) And IsNumeric(a(2))) Then Exit Function
    WeekKey = CLng(val(a(0))) & "/" & CLng(val(a(1))) & "/" & CLng(val(a(2)))
End Function

Private Function GetTbl(ws As Worksheet, ByVal nm As String) As ListObject
    Dim lo As ListObject
    On Error Resume Next
    Set lo = ws.ListObjects(nm)
    On Error GoTo 0
    Set GetTbl = lo
End Function

Private Function FindOpenWb(ByVal fullPath As String) As Workbook
    Dim wb As Workbook
    For Each wb In Application.Workbooks
        If StrComp(wb.FullName, fullPath, vbTextCompare) = 0 Then
            Set FindOpenWb = wb
            Exit Function
        End If
    Next wb
End Function

' "BAE-AWTimetableClassSchedule" -> "AW"
Private Function GuessLabel(ByVal shName As String, ByVal fName As String) As String
    Dim a As Long, b As Long, res As String
    b = InStr(1, shName, "Timetable", vbTextCompare)
    If b > 1 Then
        a = InStr(1, shName, "-", vbTextCompare)
        If a > 0 And a < b Then
            res = Trim$(Mid$(shName, a + 1, b - a - 1))
        Else
            res = Trim$(Left$(shName, b - 1))
        End If
    End If
    If res = "" Then
        res = fName
        If InStrRev(res, ".") > 0 Then res = Left$(res, InStrRev(res, ".") - 1)
    End If
    GuessLabel = res
End Function

' Arabic text from character codes (keeps this file pure ASCII)
Private Function AR(ByVal codes As String) As String
    Dim parts() As String, i As Long, res As String
    parts = Split(codes, " ")
    For i = 0 To UBound(parts)
        If Len(parts(i)) > 0 Then res = res & ChrW(CLng(parts(i)))
    Next i
    AR = res
End Function

' protects text that Excel could read as a formula
Private Function TX(ByVal s As String) As String
    TX = s
    If Len(s) > 0 Then
        Select Case Left$(s, 1)
            Case "=", "+", "-", "@"
                TX = "'" & s
        End Select
    End If
End Function

Private Sub AddAlert(ByVal sev As String, ByVal typ As String, ByVal who As String, ByVal det As String, ByVal act As String)
    m_Alerts.Add Array(sev, typ, who, det, act)
End Sub

Private Sub AddLogRow(ByVal a As String, ByVal b As String, ByVal clr As Long)
    m_LogRows.Add Array(a, b, clr)
End Sub

Private Sub AddLesson(ByVal lab As String, ByVal d As Long, ByVal p As Long, ByVal cls As String, _
                      ByVal subj As String, ByVal tch As String, ByVal rom As String)
    m_N = m_N + 1
    If m_N > UBound(m_Lab) Then
        ReDim Preserve m_Lab(1 To UBound(m_Lab) + 2000)
        ReDim Preserve m_Day(1 To UBound(m_Day) + 2000)
        ReDim Preserve m_Per(1 To UBound(m_Per) + 2000)
        ReDim Preserve m_Cls(1 To UBound(m_Cls) + 2000)
        ReDim Preserve m_Sub(1 To UBound(m_Sub) + 2000)
        ReDim Preserve m_Tch(1 To UBound(m_Tch) + 2000)
        ReDim Preserve m_Rom(1 To UBound(m_Rom) + 2000)
    End If
    m_Lab(m_N) = lab: m_Day(m_N) = d: m_Per(m_N) = p
    m_Cls(m_N) = cls: m_Sub(m_N) = subj: m_Tch(m_N) = tch: m_Rom(m_N) = rom
End Sub

Private Sub CompactLessons()
    Dim i As Long, j As Long
    j = 0
    For i = 1 To m_N
        If m_Lab(i) <> "" Then
            j = j + 1
            If j <> i Then
                m_Lab(j) = m_Lab(i): m_Day(j) = m_Day(i): m_Per(j) = m_Per(i)
                m_Cls(j) = m_Cls(i): m_Sub(j) = m_Sub(i): m_Tch(j) = m_Tch(i): m_Rom(j) = m_Rom(i)
            End If
        End If
    Next i
    m_N = j
End Sub

Private Function FilesSummary() As String
    Dim i As Long, s As String
    For i = 1 To m_NF
        s = s & "- " & m_FName(i) & " : " & m_FStat(i) & vbLf
    Next i
    FilesSummary = s
End Function

Private Function JoinLabels() As String
    Dim k As Variant, s As String
    For Each k In m_LabOrder.Keys
        If s <> "" Then s = s & ", "
        s = s & k
    Next k
    JoinLabels = s
End Function

Private Function CountOK() As Long
    Dim i As Long, n As Long
    For i = 1 To m_NF
        If Left$(m_FStat(i), 2) = "OK" Then n = n + 1
    Next i
    CountOK = n
End Function

' forget everything read from the exports (used when the week is changed and the folder is read again)
Private Sub ResetScan()
    Dim i As Long
    m_N = 0
    m_NF = 0
    m_LabOrder.RemoveAll
    dictOtherWeeks.RemoveAll
    For i = 1 To 9
        m_Times(i) = ""
    Next i
    m_TimesBad = ""
    m_Unparsed = 0
End Sub

' "m/d/yyyy" -> date serial (0 if it cannot be read)
Private Function KeySerial(ByVal wk As String) As Double
    Dim a() As String
    If wk = "" Then Exit Function
    a = Split(wk, "/")
    If UBound(a) <> 2 Then Exit Function
    KeySerial = CDbl(DateSerial(CLng(a(2)), CLng(a(0)), CLng(a(1))))
End Function

Private Sub NoteOtherWeek(ByVal wk As String)
    Dim sr As Double
    On Error Resume Next
    sr = KeySerial(wk)
    If sr > 0 Then dictOtherWeeks(wk) = sr
    On Error GoTo 0
End Sub

' Writes the week into the cell that feeds B3 (E1 in the master), or into B3 itself when B3 is plain text.
Private Function ApplyWeek(wsM As Worksheet, ByVal wk As String) As Boolean
    Dim a() As String, d As Date, endD As Date, f As String
    Dim p As Long, q As Long, addr As String, c As Range

    On Error GoTo Bad
    a = Split(wk, "/")
    d = DateSerial(CLng(a(2)), CLng(a(0)), CLng(a(1)))
    f = wsM.Range("B3").Formula
    If Left$(f, 1) = "=" Then
        p = InStr(1, f, "TEXT(", vbTextCompare)
        If p > 0 Then
            q = InStr(p + 5, f, ",")
            If q > p + 5 Then
                addr = Trim(Mid$(f, p + 5, q - p - 5))
                Set c = wsM.Range(addr)
            End If
        End If
        If c Is Nothing Then Exit Function
        c.NumberFormat = "dd/mm/yyyy"
        c.Value = d
        wsM.Calculate
    Else
        endD = d + 4
        wsM.Range("B3").Value = "From " & Month(d) & "/" & Day(d) & "/" & Year(d) & " To " & Month(endD) & "/" & Day(endD) & "/" & Year(endD)
    End If
    ApplyWeek = True
    Exit Function
Bad:
    ApplyWeek = False
End Function

' No export matched the week of B3. When the exports found belong to another week, move the schedule week to the
' newest one: automatically if it is LATER than the current week, after a question if it is EARLIER.
Private Function AdoptExportWeek(wsM As Worksheet, ByVal targetKey As String, ByVal curText As String) As Boolean
    Dim k As Variant, best As Double, bestKey As String, ans As Long
    If dictOtherWeeks.Count = 0 Then Exit Function
    For Each k In dictOtherWeeks.Keys
        If dictOtherWeeks(k) > best Then
            best = dictOtherWeeks(k)
            bestKey = CStr(k)
        End If
    Next k
    If bestKey = "" Then Exit Function
    If best <= KeySerial(targetKey) Then
        ans = MsgBox("The exports in the folder are for the week starting " & bestKey & "," & vbLf & _
                     "which is EARLIER than the week in the schedule:" & vbLf & curText & vbLf & vbLf & _
                     "Use the week of the exports instead?", vbYesNo + vbQuestion + vbDefaultButton2, "Weekly_Schedule")
        If ans <> vbYes Then Exit Function
    End If
    If ApplyWeek(wsM, bestKey) Then
        m_WeekNote = "Week set from the exports: " & bestKey & "  (it was: " & curText & ")"
        AdoptExportWeek = True
    End If
End Function

Private Sub NoteTime(ByVal p As Long, ByVal tm As String, ByVal lab As String)
    If m_Times(p) = "" Then
        m_Times(p) = tm
    ElseIf m_Times(p) <> tm Then
        If InStr(1, m_TimesBad, "P" & p & ": ", vbTextCompare) = 0 Then
            m_TimesBad = m_TimesBad & "P" & p & ": " & m_Times(p) & " vs " & tm & " (" & lab & ")   "
        End If
    End If
End Sub


' =====================================================================
'  IMPORT_SETTINGS SHEET  (created automatically)
' =====================================================================
Private Function EnsureImportSettings() As Worksheet
    Dim ws As Worksheet
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(SH_SET)
    If ws Is Nothing Then
        Set ws = ThisWorkbook.Worksheets.Add(After:=ThisWorkbook.Sheets(ThisWorkbook.Sheets.Count))
        If Not ws Is Nothing Then ws.Name = SH_SET
    End If
    If Not ws Is Nothing Then
        BuildSettingsSheet ws
    End If
    Set EnsureImportSettings = ws
End Function

Private Sub BuildSettingsSheet(ws As Worksheet)
    On Error Resume Next
    If CellTxt(ws.Range("B1").Value) = "" Then
        ws.Range("B1").Value = AR("1573 1593 1583 1575 1583 1575 1578 32 1575 1604 1575 1587 1578 1610 1585 1575 1583 32 1605 1606 32 1575 1604 1580 1583 1575 1608 1604 32 1575 1604 1593 1575 1605 1577 32 40 65 87 32 1608 32 67 67 41")
        ws.Range("B1").Font.Size = 14
        ws.Range("B1").Font.Bold = True
        ws.Columns("A").ColumnWidth = 2
        ws.Columns("B").ColumnWidth = 28
        ws.Columns("C").ColumnWidth = 12
        ws.Columns("D").ColumnWidth = 40
        ws.Columns("E").ColumnWidth = 3
        ws.Columns("F").ColumnWidth = 30
        ws.Columns("G").ColumnWidth = 34
        ws.Columns("H").ColumnWidth = 3
        ws.Columns("I").ColumnWidth = 16
        ws.Columns("J").ColumnWidth = 26
        ws.Rows("2:3").RowHeight = 48
        ws.Tab.Color = RGB(255, 192, 0)
    End If
    BuildRulesTable ws
    BuildAliasTable ws
    BuildCodesTable ws
End Sub

Private Sub BuildRulesTable(ws As Worksheet)
    Dim lo As ListObject
    On Error Resume Next
    If Not GetTbl(ws, "NameRules") Is Nothing Then Exit Sub
    ws.Range("B2:D3").Merge
    ws.Range("B2").Value = AR("1571 1587 1605 1575 1569 32 1605 1588 1578 1585 1603 1577 58 32 1573 1584 1575 32 1603 1575 1606 32 1601 1610 32 1575 1604 1606 1592 1575 1605 32 1605 1583 1585 1587 32 1570 1582 1585 32") & _
        AR("1576 1575 1604 1575 1587 1605 32 1606 1601 1587 1607 32 1601 1575 1603 1578 1576 32 1575 1587 1605 32 1605 1583 1585 1587 1606 1575 32 1607 1606 1575 46 32 83 116 114 105 99 116 58 32 1604 1575 32") & _
        AR("1578 1615 1587 1578 1608 1585 1583 32 1581 1589 1577 32 1573 1604 1575 32 1573 1584 1575 32 1603 1575 1606 1578 32 1605 1575 1583 1578 1607 1575 32 82 76 71 32 1571 1608 32 72 81 1548 32 1571 1608 32") & _
        AR("1602 1575 1593 1578 1607 1575 32 1602 1575 1593 1578 1607 1548 32 1571 1608 32 1601 1589 1604 1607 1575 32 1605 1606 32 1601 1589 1608 1604 1607 46 32 65 99 99 101 112 116 58 32") & _
        AR("1578 1615 1587 1578 1608 1585 1583 32 1603 1604 32 1581 1589 1589 1607 46")
    ws.Range("B2").WrapText = True
    ws.Range("B2").VerticalAlignment = xlTop
    ws.Range("B5:D5").Value = Array("Teacher (English name)", "Rule", "Note")
    ws.Range("B6:D6").Value = Array("Al Zahrani Khalid", "Strict", "Shares the name with a non-religion teacher")
    Set lo = ws.ListObjects.Add(xlSrcRange, ws.Range("B5:D10"), , xlYes)
    lo.Name = "NameRules"
    lo.TableStyle = "TableStyleMedium2"
    lo.ListColumns(1).DataBodyRange.Validation.Delete
    lo.ListColumns(1).DataBodyRange.Validation.Add xlValidateList, xlValidAlertWarning, xlBetween, "=Teachers_List"
    lo.ListColumns(2).DataBodyRange.Validation.Delete
    lo.ListColumns(2).DataBodyRange.Validation.Add xlValidateList, xlValidAlertStop, xlBetween, "Strict,Accept"
End Sub

Private Sub BuildAliasTable(ws As Worksheet)
    Dim lo As ListObject
    On Error Resume Next
    If Not GetTbl(ws, "NameAliases") Is Nothing Then Exit Sub
    ws.Range("F2:G3").Merge
    ws.Range("F2").Value = AR("1605 1585 1575 1583 1601 1575 1578 32 1575 1604 1571 1587 1605 1575 1569 58 32 1573 1584 1575 32 1603 1615 1578 1576 32 1575 1604 1575 1587 1605 32 1601 1610 32 1575 1604 1606 1592 1575 1605 32") & _
        AR("1576 1589 1610 1594 1577 32 1578 1582 1578 1604 1601 32 1593 1606 32 1575 1604 1605 1575 1587 1578 1585 32 1601 1575 1603 1578 1576 1607 32 1607 1606 1575 32 1603 1605 1575 32 1610 1592 1607 1585 32 1601 1610 32") & _
        AR("1575 1604 1606 1592 1575 1605 1548 32 1608 1576 1580 1575 1606 1576 1607 32 1575 1587 1605 32 1575 1604 1605 1583 1585 1587 32 1603 1605 1575 32 1607 1608 32 1601 1610 32 1575 1604 1605 1575 1587 1578 1585 46")
    ws.Range("F2").WrapText = True
    ws.Range("F2").VerticalAlignment = xlTop
    ws.Range("F5:G5").Value = Array("Name in the system", "Teacher (English name in master)")
    Set lo = ws.ListObjects.Add(xlSrcRange, ws.Range("F5:G10"), , xlYes)
    lo.Name = "NameAliases"
    lo.TableStyle = "TableStyleMedium2"
    lo.ListColumns(2).DataBodyRange.Validation.Delete
    lo.ListColumns(2).DataBodyRange.Validation.Add xlValidateList, xlValidAlertWarning, xlBetween, "=Teachers_List"
End Sub

Private Sub BuildCodesTable(ws As Worksheet)
    Dim lo As ListObject
    On Error Resume Next
    If Not GetTbl(ws, "ReligionCodes") Is Nothing Then Exit Sub
    ws.Range("I2:J3").Merge
    ws.Range("I2").Value = AR("1585 1605 1608 1586 32 1605 1608 1575 1583 32 1575 1604 1583 1610 1606 32 1575 1604 1605 1593 1578 1605 1583 1577 58 32 82 76 71 32 1604 1604 1583 1610 1606 32 1608 72 81 32") & _
        AR("1604 1604 1602 1585 1570 1606 46 32 1571 1590 1601 32 1585 1605 1586 1611 1575 32 1580 1583 1610 1583 1611 1575 32 1593 1606 1583 32 1575 1604 1581 1575 1580 1577 46")
    ws.Range("I2").WrapText = True
    ws.Range("I2").VerticalAlignment = xlTop
    ws.Range("I5:J5").Value = Array("Subject code", "Note")
    ws.Range("I6:J6").Value = Array("RLG", "Religion")
    ws.Range("I7:J7").Value = Array("HQ", "Quran")
    Set lo = ws.ListObjects.Add(xlSrcRange, ws.Range("I5:J9"), , xlYes)
    lo.Name = "ReligionCodes"
    lo.TableStyle = "TableStyleMedium2"
End Sub

Private Sub LoadImportRules(wsI As Worksheet)
    Dim lo As ListObject, i As Long, a As String, b As String, nk As String, r As String
    Dim haveRules As Boolean, haveCodes As Boolean

    ' ---- rules (Strict / Accept) ----
    If Not wsI Is Nothing Then Set lo = GetTbl(wsI, "NameRules")
    If Not lo Is Nothing Then
        haveRules = True
        For i = 1 To lo.ListRows.Count
            a = CellTxt(lo.DataBodyRange(i, 1).Value)
            If a <> "" Then
                nk = NormKey(a)
                If dictByNorm.Exists(nk) Then
                    r = LCase$(CellTxt(lo.DataBodyRange(i, 2).Value))
                    If r = "accept" Then
                        dictRule(dictByNorm(nk)) = "accept"
                    Else
                        dictRule(dictByNorm(nk)) = "strict"
                    End If
                Else
                    AddAlert "Info", "Rule for unknown name", a, "'" & a & "' in NameRules was not found in TeachersTable (English name column).", "Fix the spelling in Import_Settings."
                End If
            End If
        Next i
    End If
    If Not haveRules Then
        nk = NormKey("Al Zahrani Khalid")
        If dictByNorm.Exists(nk) Then dictRule(dictByNorm(nk)) = "strict"
    End If

    ' ---- aliases ----
    Set lo = Nothing
    If Not wsI Is Nothing Then Set lo = GetTbl(wsI, "NameAliases")
    If Not lo Is Nothing Then
        For i = 1 To lo.ListRows.Count
            a = CellTxt(lo.DataBodyRange(i, 1).Value)
            b = CellTxt(lo.DataBodyRange(i, 2).Value)
            If a <> "" And b <> "" Then
                nk = NormKey(b)
                If dictByNorm.Exists(nk) Then
                    dictAlias(NormKey(a)) = dictByNorm(nk)
                Else
                    AddAlert "Info", "Alias for unknown name", b, "The teacher '" & b & "' in NameAliases was not found in TeachersTable.", "Fix the spelling in Import_Settings."
                End If
            End If
        Next i
    End If

    ' ---- religion subject codes ----
    Set lo = Nothing
    If Not wsI Is Nothing Then Set lo = GetTbl(wsI, "ReligionCodes")
    If Not lo Is Nothing Then
        For i = 1 To lo.ListRows.Count
            a = UCase$(CellTxt(lo.DataBodyRange(i, 1).Value))
            If a <> "" Then
                dictRelig(a) = True
                haveCodes = True
            End If
        Next i
    End If
    If Not haveCodes Then
        dictRelig("RLG") = True
        dictRelig("HQ") = True
    End If
End Sub

Private Sub SaveRule(wsI As Worksheet, ByVal eng As String, ByVal rule As String)
    Dim lo As ListObject, i As Long, lr As ListRow, done As Boolean
    If wsI Is Nothing Then Exit Sub
    Set lo = GetTbl(wsI, "NameRules")
    If lo Is Nothing Then Exit Sub
    On Error Resume Next
    For i = 1 To lo.ListRows.Count
        If CellTxt(lo.DataBodyRange(i, 1).Value) = "" Then
            lo.DataBodyRange(i, 1).Value = eng
            lo.DataBodyRange(i, 2).Value = rule
            lo.DataBodyRange(i, 3).Value = "Saved from the question on " & Format(Now, "yyyy-mm-dd")
            done = True
            Exit For
        End If
    Next i
    If Not done Then
        Set lr = lo.ListRows.Add
        lr.Range.Cells(1, 1).Value = eng
        lr.Range.Cells(1, 2).Value = rule
        lr.Range.Cells(1, 3).Value = "Saved from the question on " & Format(Now, "yyyy-mm-dd")
    End If
    On Error GoTo 0
End Sub


' =====================================================================
'  READING THE EXPORTS
' =====================================================================
Private Sub GatherAndScan(fso As Object, ByVal fPath As String, ByVal targetKey As String)
    Dim fObj As Object, fileNm As String, pass As Long, isPat As Boolean, nCand As Long, quiet As Boolean
    Dim cFull(1 To 100) As String, cShort(1 To 100) As String, cWhen(1 To 100) As Date
    Dim i As Long, j As Long, tp As String, tn As String, tw As Date

    For pass = 1 To 2
        If pass = 1 Or nCand = 0 Then
            quiet = (pass = 2)
            For Each fObj In fso.GetFolder(fPath).Files
                fileNm = fObj.Name
                If LCase$(fso.GetExtensionName(fileNm)) = "xlsx" And Left$(fileNm, 2) <> "~$" Then
                    isPat = (InStr(1, fileNm, FILE_PATTERN, vbTextCompare) > 0)
                    If (pass = 1 And isPat) Or (pass = 2 And Not isPat) Then
                        If pass = 1 Or InStr(1, fileNm, "Lesson_Plan", vbTextCompare) = 0 Then
                            If nCand < 100 Then
                                nCand = nCand + 1
                                cFull(nCand) = fObj.Path
                                cShort(nCand) = fileNm
                                cWhen(nCand) = fObj.DateLastModified
                            End If
                        End If
                    End If
                End If
            Next fObj
        End If
    Next pass

    ' oldest first, so that a newer download of the same export replaces an older one
    For i = 1 To nCand - 1
        For j = i + 1 To nCand
            If cWhen(j) < cWhen(i) Then
                tp = cFull(i): cFull(i) = cFull(j): cFull(j) = tp
                tn = cShort(i): cShort(i) = cShort(j): cShort(j) = tn
                tw = cWhen(i): cWhen(i) = cWhen(j): cWhen(j) = tw
            End If
        Next j
    Next i

    For i = 1 To nCand
        ScanOneFile cFull(i), cShort(i), targetKey, quiet
    Next i
End Sub

Private Sub ScanOneFile(ByVal fullPath As String, ByVal fName As String, ByVal targetKey As String, ByVal quiet As Boolean)
    Dim wb As Workbook, ws As Worksheet, wasOpen As Boolean, hadErr As Boolean
    Dim v As Variant, lastR As Long, lastC As Long, r As Long, c As Long
    Dim hdrR As Long, hdrC As Long, weekTxt As String, fileKey As String
    Dim t As String, lab As String, status As String, nLes As Long, startN As Long, f As Long
    Dim colDay() As Long, colPer() As Long, curDay As Long, prevP As Long, dl As Long, p As Long
    Dim cls As String, txt As String, ln() As String, nL As Long
    Dim subj As String, tch As String, rom As String, tm As String, j As Long

    status = "OK"
    startN = m_N
    On Error GoTo EH

    Set wb = FindOpenWb(fullPath)
    If wb Is Nothing Then
        Set wb = Workbooks.Open(fullPath, UpdateLinks:=False, ReadOnly:=True)
    Else
        wasOpen = True
    End If
    Set ws = wb.Worksheets(1)
    lab = GuessLabel(ws.Name, fName)

    With ws.UsedRange
        lastR = .Row + .Rows.Count - 1
        lastC = .Column + .Columns.Count - 1
    End With
    If lastR > 1000 Then lastR = 1000
    If lastC > 300 Then lastC = 300
    If lastR < 3 Or lastC < 3 Then
        status = "NOT_EXPORT"
        GoTo Fin
    End If
    v = ws.Range(ws.Cells(1, 1), ws.Cells(lastR, lastC)).Value

    ' header row = the cell "Class" in the first columns ; days row above it ; times row below it
    For r = 1 To 30
        If r > lastR Then Exit For
        For c = 1 To 8
            If c > lastC Then Exit For
            If LCase$(CellTxt(v(r, c))) = "class" Then
                hdrR = r
                hdrC = c
                Exit For
            End If
        Next c
        If hdrR > 0 Then Exit For
    Next r
    If hdrR = 0 Then
        status = "NOT_EXPORT"
        GoTo Fin
    End If

    ' week written in the export ("From 11/29/2026 To 12/3/2026")
    For r = 1 To 12
        If r > lastR Then Exit For
        For c = 1 To lastC
            t = CellTxt(v(r, c))
            If Len(t) > 5 Then
                If LCase$(Left$(t, 5)) = "from " Then
                    weekTxt = t
                    Exit For
                End If
            End If
        Next c
        If weekTxt <> "" Then Exit For
    Next r
    fileKey = WeekKey(weekTxt)
    If targetKey <> "" And fileKey <> "" Then
        If fileKey <> targetKey Then
            status = "Skipped - other week (file: " & fileKey & ", master: " & targetKey & ")"
            NoteOtherWeek fileKey
            GoTo Fin
        End If
    End If
    If fileKey = "" Then status = "OK - week not verified"

    ' a second export of the same source for the same week: the newer one replaces the older one
    If m_LabOrder.Exists(lab) Then
        For j = 1 To m_N
            If m_Lab(j) = lab Then m_Lab(j) = ""
        Next j
        f = m_LabOrder(lab)
        m_FStat(f) = "Replaced by newer file: " & fName
    End If
    m_LabOrder(lab) = m_NF + 1

    ' columns -> day / period
    ReDim colDay(1 To lastC)
    ReDim colPer(1 To lastC)
    curDay = -1
    prevP = 0
    For c = hdrC + 1 To lastC
        dl = -1
        If hdrR > 1 Then dl = DayIdx(CellTxt(v(hdrR - 1, c)))
        If dl >= 0 Then curDay = dl
        t = CellTxt(v(hdrR, c))
        If t <> "" Then
            If IsNumeric(t) Then
                p = CLng(val(t))
                If p >= 1 And p <= 9 Then
                    If dl < 0 Then
                        If curDay < 0 Then
                            curDay = 0
                        ElseIf p <= prevP Then
                            curDay = curDay + 1
                        End If
                    End If
                    prevP = p
                    If curDay >= 0 And curDay <= 4 Then
                        colDay(c) = curDay + 1
                        colPer(c) = p
                        If hdrR + 1 <= lastR Then
                            tm = Replace(Replace(CellTxt(v(hdrR + 1, c)), vbCr, ""), vbLf, " - ")
                            If tm <> "" Then NoteTime p, tm, lab
                        End If
                    End If
                End If
            End If
        End If
    Next c

    ' lessons : each cell = subject / teacher / room ; the class is in the first column
    For r = hdrR + 2 To lastR
        cls = CellTxt(v(r, hdrC))
        If cls <> "" Then
            For c = hdrC + 1 To lastC
                If colPer(c) > 0 Then
                    txt = CellTxt(v(r, c))
                    If txt <> "" Then
                        ln = Split(Replace(txt, vbCr, ""), vbLf)
                        nL = UBound(ln) + 1
                        subj = Trim$(ln(0))
                        tch = ""
                        rom = ""
                        If nL >= 2 Then tch = Trim$(ln(1))
                        If nL >= 3 Then rom = Trim$(ln(2))
                        If nL > 3 Then
                            For j = 3 To nL - 1
                                rom = rom & " " & Trim$(ln(j))
                            Next j
                        End If
                        If tch = "" Then
                            m_Unparsed = m_Unparsed + 1
                        Else
                            AddLesson lab, colDay(c) - 1, colPer(c), cls, subj, tch, rom
                            nLes = nLes + 1
                        End If
                    End If
                End If
            Next c
        End If
    Next r

Fin:
    On Error Resume Next
    If Not wb Is Nothing Then
        If Not wasOpen Then wb.Close SaveChanges:=False
    End If
    If hadErr Then
        For j = startN + 1 To m_N
            m_Lab(j) = ""
        Next j
        If m_LabOrder.Exists(lab) Then m_LabOrder.Remove lab
        nLes = 0
    End If
    On Error GoTo 0
    If status = "NOT_EXPORT" Then
        If quiet Then Exit Sub
        status = "Skipped - not a timetable export (no 'Class' header found)"
    End If
    If m_NF < UBound(m_FName) Then
        m_NF = m_NF + 1
        m_FName(m_NF) = fName
        m_FLab(m_NF) = lab
        m_FWeek(m_NF) = weekTxt
        m_FStat(m_NF) = status
        m_FRead(m_NF) = nLes
    End If
    Exit Sub

EH:
    status = "Error: " & Err.Description
    hadErr = True
    Resume Fin
End Sub


' =====================================================================
'  MATCHING TEACHERS
' =====================================================================
Private Function HasEvidence(ByVal nk As String, ByVal m As String) As Boolean
    Dim rk As String
    If dictSysRel.Exists(nk) Then
        HasEvidence = True
        Exit Function
    End If
    If dictTeacherRoom.Exists(m) Then
        rk = dictTeacherRoom(m)
        If rk <> "" And dictSysRooms.Exists(nk) Then
            If InStr(1, dictSysRooms(nk), "|" & rk & "|") > 0 Then HasEvidence = True
        End If
    End If
End Function

' lesson i is "his" for sure: religion subject, or his own room, or a class listed for him in Class_Data
Private Function Confirmed(ByVal i As Long, ByVal m As String) As Boolean
    Dim rk As String
    If dictRelig.Exists(UCase$(m_Sub(i))) Then
        Confirmed = True
        Exit Function
    End If
    rk = NormKey(m_Rom(i))
    If rk <> "" Then
        If dictTeacherRoom.Exists(m) Then
            If dictTeacherRoom(m) = rk Then
                Confirmed = True
                Exit Function
            End If
        End If
    End If
    If dictClassTeacher.Exists(m_Cls(i)) Then
        If dictClassTeacher(m_Cls(i)) = m Then Confirmed = True
    End If
End Function

Private Sub ResolveNames()
    Dim i As Long, nk As String, raw As String, k As Variant, t As Variant
    Dim meth As String, m As String, tk As String, rk As String, cur As String
    Dim best As Long, bestM As String, tie As Boolean, d As Long, thr As Long

    ' distinct names found in the exports (with evidence : religion subject / rooms)
    For i = 1 To m_N
        nk = NormKey(m_Tch(i))
        If nk <> "" Then
            If Not dictSysRaw.Exists(nk) Then dictSysRaw(nk) = m_Tch(i)
            If dictRelig.Exists(UCase$(m_Sub(i))) Then dictSysRel(nk) = True
            rk = NormKey(m_Rom(i))
            If rk <> "" Then
                cur = ""
                If dictSysRooms.Exists(nk) Then cur = dictSysRooms(nk)
                If InStr(1, cur, "|" & rk & "|") = 0 Then dictSysRooms(nk) = cur & "|" & rk & "|"
            End If
        End If
    Next i

    ' 1) alias, exact (ignoring case / spaces / hyphens), same words in another order
    For Each k In dictSysRaw.Keys
        raw = dictSysRaw(k)
        m = ""
        meth = ""
        If dictAlias.Exists(k) Then
            m = dictAlias(k)
            meth = "alias"
        ElseIf dictByNorm.Exists(k) Then
            m = dictByNorm(k)
            meth = "exact"
        Else
            tk = TokKey(raw)
            If tk <> "" Then
                If dictByTok.Exists(tk) Then
                    m = dictByTok(tk)
                    meth = "reordered"
                End If
            End If
        End If
        If m <> "" Then
            dictRes(k) = m
            dictMeth(k) = meth
            dictHit(m) = True
            If meth = "reordered" Then
                AddAlert "Info", "Words in another order", dictTeacherEng(m), "System name '" & raw & "' was matched to '" & dictTeacherEng(m) & "'.", "Nothing to do (add an alias to silence this note)."
            End If
        End If
    Next k

    ' 2) similar spelling (1-2 letters) - only for ACTIVE teachers who found nothing, and only with evidence
    For Each k In dictSysRaw.Keys
        If Not dictRes.Exists(k) Then
            If Len(k) >= 6 Then
                raw = dictSysRaw(k)
                best = 99
                bestM = ""
                tie = False
                If Len(k) <= 9 Then
                    thr = 1
                Else
                    thr = 2
                End If
                For Each t In dictTeacherEng.Keys
                    If Not dictHit.Exists(t) Then
                        If dictTeacherStatus(t) = "yes" Then
                            d = Lev(CStr(k), NormKey(dictTeacherEng(t)), thr)
                            If d <= thr Then
                                If HasEvidence(CStr(k), CStr(t)) Then
                                    If d < best Then
                                        best = d
                                        bestM = CStr(t)
                                        tie = False
                                    ElseIf d = best Then
                                        tie = True
                                    End If
                                End If
                            End If
                        End If
                    End If
                Next t
                If bestM <> "" And Not tie Then
                    dictRes(k) = bestM
                    dictMeth(k) = "similar"
                    dictHit(bestM) = True
                    dictFuzz(bestM) = raw
                    AddAlert "Medium", "Name matched by similar spelling", dictTeacherEng(bestM), "System name '" & raw & "' was matched to '" & dictTeacherEng(bestM) & "' (spelling differs slightly).", "Check it. If it is the same person, add it in Import_Settings > NameAliases and this note disappears."
                    AddLogRow "Import", "Similar name: '" & raw & "' = [" & dictTeacherEng(bestM) & "]", RGB(255, 235, 156)
                End If
            End If
        End If
    Next k
End Sub

' teachers without any rule whose lessons look foreign (other room, other subject, class not his) -> ask once
Private Sub AskUnlistedRules(wsI As Worksheet)
    Dim i As Long, nk As String, m As String, k As Variant, ans As Long, msg As String

    For i = 1 To m_N
        nk = NormKey(m_Tch(i))
        If dictRes.Exists(nk) Then
            m = dictRes(nk)
            If Not dictRule.Exists(m) Then
                If Not Confirmed(i, m) Then
                    dictUncN(m) = dictUncN(m) + 1
                    If dictUncN(m) <= 4 Then
                        dictUncS(m) = dictUncS(m) & "   - " & m_Cls(i) & "  |  " & m_Sub(i) & "  |  " & m_Rom(i) & "  |  " & DayShort(m_Day(i)) & " P" & m_Per(i) & vbLf
                    End If
                End If
            End If
        End If
    Next i

    For Each k In dictUncN.Keys
        msg = "Teacher: " & dictTeacherEng(k) & vbLf & vbLf & _
              dictUncN(k) & " lesson(s) of this name are NOT religion (RLG/HQ), NOT in his room and NOT in his classes, e.g.:" & vbLf & _
              dictUncS(k) & vbLf & _
              "Is there ANOTHER teacher with the same name?" & vbLf & vbLf & _
              "YES    = Strict: only his religion / room / class lessons are imported." & vbLf & _
              "NO     = they are all his: import everything (Accept)." & vbLf & _
              "Cancel = decide later (everything is imported this time)." & vbLf & vbLf & _
              "Your answer is saved in Import_Settings > NameRules (you can change it there)."
        ans = MsgBox(msg, vbYesNoCancel + vbQuestion + vbDefaultButton2, "Shared name check")
        If ans = vbYes Then
            dictRule(k) = "strict"
            SaveRule wsI, CStr(dictTeacherEng(k)), "Strict"
        ElseIf ans = vbNo Then
            dictRule(k) = "accept"
            SaveRule wsI, CStr(dictTeacherEng(k)), "Accept"
        End If
    Next k
End Sub

Private Function DayShort(ByVal d As Long) As String
    Select Case d
        Case 0: DayShort = "Sun"
        Case 1: DayShort = "Mon"
        Case 2: DayShort = "Tue"
        Case 3: DayShort = "Wed"
        Case 4: DayShort = "Thu"
        Case Else: DayShort = "?"
    End Select
End Function

' puts every lesson in its place (same cell text as before) and keeps the statistics
Private Sub RouteLessons(tblColors As ListObject)
    Dim i As Long, nk As String, m As String, subj As String, cls As String
    Dim isRel As Boolean, ok As Boolean, shown As Boolean, foundKeyword As Boolean
    Dim cellVal As String, rx As Long, tempKW As String, sysKey As String, key As String

    For i = 1 To m_N
        nk = NormKey(m_Tch(i))
        subj = m_Sub(i)
        cls = m_Cls(i)
        isRel = dictRelig.Exists(UCase$(subj))
        shown = (m_Per(i) >= 2 And m_Per(i) <= 5)
        m = ""
        If dictRes.Exists(nk) Then m = dictRes(nk)

        If m <> "" Then
            ok = True
            If dictRule.Exists(m) Then
                If dictRule(m) = "strict" Then ok = Confirmed(i, m)
            End If

            If ok Then
                dictTot(m) = dictTot(m) + 1
                If shown Then
                    If UCase$(subj) = "RLG" Then
                        cellVal = cls
                        If m_Rom(i) <> "" Then cellVal = cellVal & vbLf & m_Rom(i)
                    Else
                        cellVal = subj & vbLf & cls
                        If m_Rom(i) <> "" Then cellVal = cellVal & vbLf & m_Rom(i)
                        foundKeyword = False
                        For rx = 1 To tblColors.ListRows.Count
                            tempKW = Trim(tblColors.DataBodyRange(rx, 1).Value)
                            If tempKW <> "" And LCase(tempKW) <> "normal" Then
                                If InStr(1, cellVal, tempKW, vbTextCompare) > 0 Then
                                    foundKeyword = True
                                    Exit For
                                End If
                            End If
                        Next rx
                        If Not foundKeyword Then cellVal = "ALERT_RED" & vbLf & cellVal
                    End If

                    sysKey = m & "|" & m_Day(i) & "|" & m_Per(i)
                    If dictAllData.Exists(sysKey) Then
                        dictAllData(sysKey) = dictAllData(sysKey) & vbLf & "--" & vbLf & cellVal
                    Else
                        dictAllData(sysKey) = cellVal
                    End If
                    dictClassFoundSource(cls) = m
                    dictClassCount(cls) = dictClassCount(cls) + 1

                    key = m & "|" & m_Lab(i)
                    dictCnt(key) = dictCnt(key) + 1
                    key = m & "|" & UCase$(subj)
                    dictSubj(key) = dictSubj(key) + 1
                    dictLabShown(m_Lab(i)) = dictLabShown(m_Lab(i)) + 1
                Else
                    dictOut(m) = dictOut(m) + 1
                End If
            Else
                m_Skipped.Add Array(cls, m_Day(i), m_Per(i), m, subj, m_Rom(i), m_Lab(i))
            End If

        ElseIf isRel Then
            ' a religion lesson given by someone who is not in TeachersTable
            If shown Then
                dictClassFoundSource(cls) = m_Tch(i)
                dictClassCount(cls) = dictClassCount(cls) + 1
            End If
            dictUnk(m_Tch(i)) = dictUnk(m_Tch(i)) + 1
        End If
    Next i
End Sub

Private Sub BuildAlerts(ByVal weekTxt As String)
    Dim i As Long, ex As Variant, key As Variant, k As Variant, it As Variant
    Dim s As String, n As Long, d As Long, nb As String, eng As String
    Dim dSk As Object: Set dSk = NewDict()

    If m_WeekNote <> "" Then
        AddAlert "Info", "Week updated from the exports", "Weekly_Schedule", m_WeekNote, "Nothing to do. (The week date is taken from the exports.)"
    End If

    ' files
    For i = 1 To m_NF
        If Left$(m_FStat(i), 2) <> "OK" Then
            If Left$(m_FStat(i), 8) = "Replaced" Then
                AddAlert "Info", "Older export replaced", m_FName(i), m_FStat(i), "Nothing to do: the newest file of the same source is used."
            ElseIf Left$(m_FStat(i), 13) = "Skipped - oth" Then
                If m_LabOrder.Exists(m_FLab(i)) Then
                    AddAlert "Info", "Export of another week ignored", m_FName(i), m_FStat(i), "You can delete old exports from the folder."
                Else
                    AddAlert "Medium", "Export of another week ignored", m_FName(i), m_FStat(i), "Download the export of the current week."
                End If
            Else
                AddAlert "High", "File not used", m_FName(i), m_FStat(i), "Check the file or download it again."
                AddLogRow "Import", "File not used: " & m_FName(i), RGB(255, 150, 150)
            End If
        ElseIf InStr(1, m_FStat(i), "not verified", vbTextCompare) > 0 Then
            AddAlert "Medium", "Week of the export not verified", m_FName(i), "No readable 'From ... To ...' date was found in the file.", "Make sure it is the export of the current week."
        End If
    Next i

    For Each ex In Split(EXPECTED_LABELS, ",")
        If Trim(ex) <> "" Then
            If Not m_LabOrder.Exists(Trim(ex)) Then
                AddAlert "High", "Missing export", CStr(Trim(ex)), "No valid export of source '" & Trim(ex) & "' was found for the week " & weekTxt & ".", "Download it and put it in the workbook folder, then run again."
                AddLogRow "Import", "Missing export: " & Trim(ex), RGB(255, 150, 150)
            End If
        End If
    Next ex

    If m_TimesBad <> "" Then
        AddAlert "Medium", "Period times differ", "Header D5:G5", "The exports do not agree on the period times: " & m_TimesBad, "The first time found was written in the header. Check them."
        AddLogRow "Import", "Period times differ between days/files", RGB(255, 235, 156)
    End If
    If m_Unparsed > 0 Then
        AddAlert "Info", "Cells without a teacher", "", m_Unparsed & " cell(s) in the exports have no teacher line and were ignored.", ""
    End If

    ' active teachers without lessons (+ closest names in the system)
    For Each key In dictTeacherStatus.Keys
        If dictTeacherStatus(key) = "yes" Then
            If Not dictHit.Exists(key) Then
                eng = dictTeacherEng(key)
                nb = ""
                n = 0
                For Each k In dictSysRaw.Keys
                    If Not dictRes.Exists(k) Then
                        d = Lev(CStr(k), NormKey(eng), 4)
                        If d <= 4 And n < 3 Then
                            If nb <> "" Then nb = nb & " ; "
                            nb = nb & dictSysRaw(k)
                            n = n + 1
                        End If
                    End If
                Next k
                s = "No lesson of this name was found in the exports."
                If nb <> "" Then s = s & " Closest names in the system: " & nb
                AddAlert "Medium", "Active teacher without lessons", CStr(key), s, "If he teaches, write his name as the system does in TeachersTable (English name) or add an alias in Import_Settings."
                AddLogRow "Import", "No lessons found [" & key & "]", RGB(255, 199, 206)
            End If
        End If
    Next key

    ' inactive teachers that do have lessons
    For Each key In dictTot.Keys
        If dictTeacherStatus.Exists(key) Then
            If dictTeacherStatus(key) <> "yes" Then
                AddAlert "Medium", "Inactive teacher has lessons", CStr(key), dictTot(key) & " lesson(s) in the exports although his status is not Yes.", "Set his status to Yes if he teaches this week."
                AddLogRow "Import", "Inactive teacher has lessons [" & key & "]", RGB(220, 220, 220)
            End If
        End If
    Next key

    ' shared names : skipped lessons
    For Each it In m_Skipped
        dSk(it(3)) = dSk(it(3)) + 1
    Next it
    For Each key In dSk.Keys
        AddAlert "Medium", "Shared name - lessons skipped", dictTeacherEng(key), dSk(key) & " lesson(s) with this name were NOT imported (not RLG/HQ, not in his room, class not his).", "If any is really his: copy it from the list below into Manual_Schedule. If all are his: set his rule to Accept in Import_Settings > NameRules."
        AddLogRow "Import", "Shared name: " & dSk(key) & " skipped [" & dictTeacherEng(key) & "]", RGB(255, 204, 0)
    Next key

    ' religion lessons by teachers who are not in TeachersTable
    For Each key In dictUnk.Keys
        AddAlert "High", "Religion lessons by an unlisted teacher", CStr(key), dictUnk(key) & " religion lesson(s) belong to a teacher who is not in TeachersTable.", "Add him to TeachersTable (English name exactly as shown here), or add an alias if it is a known teacher."
        AddLogRow "Import", "Unlisted teacher with religion lessons: " & key, RGB(255, 150, 150)
    Next key

    ' lessons the schedule cannot show (periods 1, 6, 7)
    For Each key In dictOut.Keys
        AddAlert "Info", "Lessons outside periods 2-5", dictTeacherEng(key), dictOut(key) & " lesson(s) are in periods 1, 6 or 7 and are not shown in the schedule.", ""
        AddLogRow "Import", dictOut(key) & " lesson(s) outside P2-5 [" & key & "]", RGB(221, 235, 247)
    Next key
End Sub


' =====================================================================
'  IMPORT_REPORT SHEET
' =====================================================================
Private Sub SecTitle(ws As Worksheet, ByRef r As Long, ByVal txt As String)
    r = r + 1
    ws.Cells(r, 1).Value = txt
    ws.Range(ws.Cells(r, 1), ws.Cells(r, 9)).Interior.Color = RGB(221, 235, 247)
    ws.Cells(r, 1).Font.Bold = True
    ws.Cells(r, 1).Font.Size = 12
    r = r + 1
End Sub

Private Sub HdrFill(ws As Worksheet, ByVal r As Long, ByVal c1 As Long, ByVal c2 As Long)
    With ws.Range(ws.Cells(r, c1), ws.Cells(r, c2))
        .Interior.Color = RGB(31, 78, 120)
        .Font.Color = vbWhite
        .Font.Bold = True
        .HorizontalAlignment = xlCenter
    End With
End Sub

Private Sub BuildImportReport(wsM As Worksheet, tblTeachers As ListObject, ByVal weekTxt As String)
    Dim ws As Worksheet
    Dim r As Long, i As Long, k As Long, c As Long, p As Long, d As Long, cc As Long
    Dim it As Variant, key As Variant, sevPass As Variant, m As String
    Dim nH As Long, nM As Long, nI As Long
    Dim labs() As String, nLab As Long
    Dim labTot As Long, rel As Long, manN As Long, shownTotal As Long, nWith As Long, nActive As Long
    Dim sTxt As String, notes As String, fillC As Long, fontC As Long
    Dim firstT As Long, ln1 As Long, ln2 As Long, h As Double, nSk As Long

    On Error GoTo RepErr
    On Error Resume Next
    Application.DisplayAlerts = False
    ThisWorkbook.Worksheets(SH_REP).Delete
    Application.DisplayAlerts = True
    On Error GoTo RepErr

    Set ws = ThisWorkbook.Worksheets.Add(After:=wsM)
    ws.Name = SH_REP
    ws.DisplayRightToLeft = False
    ws.Tab.Color = RGB(31, 78, 120)
    ws.Columns("A").ColumnWidth = 30
    ws.Columns("B:H").ColumnWidth = 22
    ws.Columns("I").ColumnWidth = 70

    For Each it In m_Alerts
        Select Case it(0)
            Case "High": nH = nH + 1
            Case "Medium": nM = nM + 1
            Case Else: nI = nI + 1
        End Select
    Next it
    For Each key In m_LabOrder.Keys
        ReDim Preserve labs(0 To nLab)
        labs(nLab) = CStr(key)
        nLab = nLab + 1
    Next key
    For Each key In dictLabShown.Keys
        shownTotal = shownTotal + dictLabShown(key)
    Next key
    For Each key In dictTeacherQuota.Keys
        nActive = nActive + 1
        If dictTeacherQuota(key) > 0 Then nWith = nWith + 1
    Next key

    ' ---- title ----
    ws.Range("A1").Value = "Weekly Import Report"
    ws.Range("A1").Font.Size = 18
    ws.Range("A1").Font.Bold = True
    ws.Range("A1").Font.Color = RGB(31, 78, 120)
    ws.Range("A2").Value = AR("1578 1602 1585 1610 1585 32 1575 1587 1578 1610 1585 1575 1583 32 1575 1604 1580 1583 1608 1604 32 1575 1604 1571 1587 1576 1608 1593 1610")
    ws.Range("A2").Font.Size = 12
    ws.Range("A3").Value = "Week: " & weekTxt & "      |      Run: " & Format(Now, "yyyy-mm-dd hh:nn")
    ws.Range("A3").Font.Color = RGB(89, 89, 89)

    ' ---- KPI tiles ----
    ws.Range("A5:F5").Value = Array("Lessons shown (P2-5)", "Active teachers", "Teachers with lessons", "High", "Medium", "Info")
    ws.Range("A6:F6").Value = Array(shownTotal, nActive, nWith, nH, nM, nI)
    With ws.Range("A5:F5")
        .Font.Color = RGB(89, 89, 89)
        .HorizontalAlignment = xlCenter
    End With
    With ws.Range("A6:F6")
        .Font.Size = 20
        .Font.Bold = True
        .HorizontalAlignment = xlCenter
    End With
    ws.Range("D6").Font.Color = RGB(156, 0, 6)
    ws.Range("E6").Font.Color = RGB(156, 87, 0)
    ws.Range("A5:F6").Borders.LineStyle = xlContinuous
    ws.Range("A5:F6").Borders.Color = RGB(191, 191, 191)
    r = 7

    ' ---- attention ----
    SecTitle ws, r, "Attention items"
    If m_Alerts.Count = 0 Then
        ws.Cells(r, 1).Value = "Nothing to report - all exports were read and every active teacher was matched."
        ws.Cells(r, 1).Font.Color = RGB(0, 97, 0)
        r = r + 1
    Else
        ws.Range("A" & r & ":C" & r).Value = Array("Item", "Severity", "Type")
        ws.Cells(r, 4).Value = "Detail"
        ws.Cells(r, 9).Value = "Suggested action"
        HdrFill ws, r, 1, 9
        r = r + 1
        For Each sevPass In Array("High", "Medium", "Info")
            For Each it In m_Alerts
                If it(0) = sevPass Then
                    ws.Cells(r, 1).Value = TX(CStr(it(2)))
                    ws.Cells(r, 2).Value = it(0)
                    ws.Cells(r, 3).Value = it(1)
                    ws.Range(ws.Cells(r, 4), ws.Cells(r, 8)).Merge
                    ws.Cells(r, 4).Value = TX(CStr(it(3)))
                    ws.Cells(r, 9).Value = TX(CStr(it(4)))
                    Select Case sevPass
                        Case "High"
                            fillC = RGB(255, 199, 206): fontC = RGB(156, 0, 6)
                        Case "Medium"
                            fillC = RGB(255, 235, 156): fontC = RGB(156, 87, 0)
                        Case Else
                            fillC = RGB(242, 242, 242): fontC = RGB(64, 64, 64)
                    End Select
                    ws.Range(ws.Cells(r, 1), ws.Cells(r, 9)).Interior.Color = fillC
                    ws.Cells(r, 2).Font.Color = fontC
                    ws.Cells(r, 2).Font.Bold = True
                    ws.Range(ws.Cells(r, 1), ws.Cells(r, 9)).WrapText = True
                    ws.Range(ws.Cells(r, 1), ws.Cells(r, 9)).VerticalAlignment = xlTop
                    ln1 = Int(Len(CStr(it(3))) / 95) + 1
                    ln2 = Int(Len(CStr(it(4))) / 68) + 1
                    If ln2 > ln1 Then ln1 = ln2
                    ws.Rows(r).RowHeight = 15 * ln1
                    ws.Range(ws.Cells(r, 1), ws.Cells(r, 9)).Borders.LineStyle = xlContinuous
                    ws.Range(ws.Cells(r, 1), ws.Cells(r, 9)).Borders.Color = RGB(191, 191, 191)
                    r = r + 1
                End If
            Next it
        Next sevPass
    End If

    ' ---- files ----
    SecTitle ws, r, "Files read"
    ws.Range("A" & r & ":F" & r).Value = Array("File", "Source", "Week in the file", "Lessons read", "Shown (P2-5)", "Status")
    HdrFill ws, r, 1, 6
    r = r + 1
    For i = 1 To m_NF
        ws.Cells(r, 1).Value = TX(m_FName(i))
        ws.Cells(r, 2).Value = m_FLab(i)
        ws.Cells(r, 3).Value = TX(m_FWeek(i))
        ws.Cells(r, 4).Value = m_FRead(i)
        If Left$(m_FStat(i), 2) = "OK" And dictLabShown.Exists(m_FLab(i)) Then ws.Cells(r, 5).Value = dictLabShown(m_FLab(i))
        ws.Cells(r, 6).Value = TX(m_FStat(i))
        If Left$(m_FStat(i), 2) = "OK" Then
            ws.Cells(r, 6).Font.Color = RGB(0, 97, 0)
        Else
            ws.Cells(r, 6).Font.Color = RGB(156, 0, 6)
        End If
        r = r + 1
    Next i

    ' ---- period times ----
    SecTitle ws, r, "Period times (header D5:G5 of Weekly_Schedule)"
    ws.Range("A" & r & ":D" & r).Value = Array("Period", "Time in the export", "Header before", "Changed?")
    HdrFill ws, r, 1, 4
    r = r + 1
    For p = 2 To 5
        ws.Cells(r, 1).Value = "Period " & p
        ws.Cells(r, 2).Value = TX(m_Times(p))
        ws.Cells(r, 3).Value = TX(m_PrevT(p))
        If m_Times(p) = "" Then
            ws.Cells(r, 4).Value = "not found"
        ElseIf m_Times(p) <> m_PrevT(p) Then
            ws.Cells(r, 4).Value = "CHANGED"
            ws.Cells(r, 4).Font.Bold = True
            ws.Cells(r, 4).Font.Color = RGB(156, 87, 0)
        Else
            ws.Cells(r, 4).Value = "same"
        End If
        r = r + 1
    Next p

    ' ---- teachers ----
    SecTitle ws, r, "Active teachers - lessons shown in the schedule"
    ws.Cells(r, 1).Value = "Teacher"
    For k = 0 To nLab - 1
        ws.Cells(r, 2 + k).Value = labs(k)
    Next k
    cc = 2 + nLab
    ws.Cells(r, cc).Value = "Manual"
    ws.Cells(r, cc + 1).Value = "Total shown"
    ws.Cells(r, cc + 2).Value = "Religion"
    ws.Cells(r, cc + 3).Value = "Other"
    ws.Cells(r, cc + 4).Value = "Notes"
    HdrFill ws, r, 1, cc + 4
    r = r + 1
    firstT = r
    For Each key In dictTeacherStatus.Keys
        If dictTeacherStatus(key) = "yes" Then
            m = CStr(key)
            ws.Cells(r, 1).Value = m
            labTot = 0
            For k = 0 To nLab - 1
                If dictCnt.Exists(m & "|" & labs(k)) Then
                    ws.Cells(r, 2 + k).Value = dictCnt(m & "|" & labs(k))
                    labTot = labTot + dictCnt(m & "|" & labs(k))
                Else
                    ws.Cells(r, 2 + k).Value = 0
                End If
            Next k
            manN = 0
            If dictManualCnt.Exists(m) Then manN = dictManualCnt(m)
            rel = 0
            For Each sevPass In dictRelig.Keys
                If dictSubj.Exists(m & "|" & sevPass) Then rel = rel + dictSubj(m & "|" & sevPass)
            Next sevPass
            ws.Cells(r, cc).Value = manN
            ws.Cells(r, cc + 1).Value = labTot + manN
            ws.Cells(r, cc + 2).Value = rel
            ws.Cells(r, cc + 3).Value = labTot - rel

            notes = ""
            If Not dictHit.Exists(m) Then notes = "No lessons found in the exports"
            If dictRule.Exists(m) Then
                If dictRule(m) = "strict" Then
                    If notes <> "" Then notes = notes & " ; "
                    notes = notes & "Shared-name rule: Strict"
                End If
            End If
            If dictFuzz.Exists(m) Then
                If notes <> "" Then notes = notes & " ; "
                notes = notes & "Matched by similar spelling: " & dictFuzz(m)
            End If
            If dictOut.Exists(m) Then
                If notes <> "" Then notes = notes & " ; "
                notes = notes & dictOut(m) & " lesson(s) outside P2-5"
            End If
            ws.Cells(r, cc + 4).Value = TX(notes)
            If labTot + manN = 0 Then ws.Range(ws.Cells(r, 1), ws.Cells(r, cc + 4)).Interior.Color = RGB(255, 199, 206)
            r = r + 1
        End If
    Next key
    If r > firstT Then
        ws.Range(ws.Cells(firstT, 2), ws.Cells(r - 1, cc + 3)).HorizontalAlignment = xlCenter
        ws.Range(ws.Cells(firstT - 1, 1), ws.Cells(r - 1, cc + 4)).Borders.LineStyle = xlContinuous
        ws.Range(ws.Cells(firstT - 1, 1), ws.Cells(r - 1, cc + 4)).Borders.Color = RGB(191, 191, 191)
        On Error Resume Next
        ws.Range(ws.Cells(firstT, cc + 1), ws.Cells(r - 1, cc + 1)).FormatConditions.AddDatabar
        On Error GoTo RepErr
    End If

    ' ---- free teachers per slot ----
    SecTitle ws, r, "Free teachers per slot (useful for cover)"
    ws.Cells(r, 1).Value = "Day"
    For p = 2 To 5
        ws.Cells(r, p).Value = "P" & p & "  " & m_Times(p)
    Next p
    HdrFill ws, r, 1, 5
    r = r + 1
    For d = 0 To 4
        ws.Cells(r, 1).Value = m_DayLbl(d)
        For p = 2 To 5
            sTxt = ""
            For Each key In dictTeacherStatus.Keys
                If dictTeacherStatus(key) = "yes" Then
                    If Not dictAllData.Exists(key & "|" & d & "|" & p) Then
                        If sTxt <> "" Then sTxt = sTxt & vbLf
                        sTxt = sTxt & key
                    End If
                End If
            Next key
            If sTxt = "" Then sTxt = "-"
            ws.Cells(r, p).Value = TX(sTxt)
        Next p
        ws.Range(ws.Cells(r, 1), ws.Cells(r, 5)).WrapText = True
        ws.Range(ws.Cells(r, 1), ws.Cells(r, 5)).VerticalAlignment = xlTop
        ws.Cells(r, 1).Font.Bold = True
        ws.Range(ws.Cells(r, 1), ws.Cells(r, 5)).Borders.LineStyle = xlContinuous
        ws.Range(ws.Cells(r, 1), ws.Cells(r, 5)).Borders.Color = RGB(191, 191, 191)
        ws.Rows(r).AutoFit
        r = r + 1
    Next d

    ' ---- skipped lessons (shared names) ----
    nSk = m_Skipped.Count
    If nSk > 0 Then
        SecTitle ws, r, "Lessons skipped because the name is shared (columns A:D are in the order of Manual_Schedule)"
        ws.Range("A" & r & ":G" & r).Value = Array("Class", "Day", "Period", "Teacher", "Subject", "Room", "Source")
        HdrFill ws, r, 1, 7
        r = r + 1
        For Each it In m_Skipped
            ws.Cells(r, 1).Value = TX(CStr(it(0)))
            ws.Cells(r, 2).Value = m_DayLbl(it(1))
            ws.Cells(r, 3).Value = it(2)
            ws.Cells(r, 4).Value = TX(CStr(it(3)))
            ws.Cells(r, 5).Value = TX(CStr(it(4)))
            ws.Cells(r, 6).Value = TX(CStr(it(5)))
            ws.Cells(r, 7).Value = TX(CStr(it(6)))
            r = r + 1
        Next it
    End If

    Exit Sub

RepErr:
    On Error Resume Next
    ws.Range("A4").Value = "Report could not be completed: " & Err.Description
    ws.Range("A4").Font.Color = RGB(156, 0, 6)
End Sub
