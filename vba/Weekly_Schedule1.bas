Option Explicit

Sub Weekly_Schedule()
    ' --- 1. DECLARATIONS ---
    Dim wsS As Worksheet: Set wsS = ThisWorkbook.Sheets("Settings")
    Dim wsM As Worksheet: Set wsM = ThisWorkbook.Sheets("Weekly_Schedule")
    Dim fso As Object: Set fso = CreateObject("Scripting.FileSystemObject")
    
    ' Tables
    Dim tblTeachers As ListObject: Set tblTeachers = wsS.ListObjects("TeachersTable")
    Dim tblClasses As ListObject: Set tblClasses = wsS.ListObjects("Class_Data")
    Dim tblColors As ListObject: Set tblColors = wsS.ListObjects("ColorRulesTable")
    Dim tblDays As ListObject: Set tblDays = wsS.ListObjects("DaysFormatTable")
    Dim tblManual As ListObject
    
    ' Dictionaries
    Dim dictAllData As Object: Set dictAllData = CreateObject("Scripting.Dictionary")
    Dim dictTeacherQuota As Object: Set dictTeacherQuota = CreateObject("Scripting.Dictionary")
    Dim dictIDToName As Object: Set dictIDToName = CreateObject("Scripting.Dictionary")
    Dim dictTeacherStatus As Object: Set dictTeacherStatus = CreateObject("Scripting.Dictionary")
    Dim dictClassCount As Object: Set dictClassCount = CreateObject("Scripting.Dictionary")
    Dim dictClassQuotaRef As Object: Set dictClassQuotaRef = CreateObject("Scripting.Dictionary")
    Dim dictTeacherFormatCell As Object: Set dictTeacherFormatCell = CreateObject("Scripting.Dictionary")
    Dim dictClassFoundSource As Object: Set dictClassFoundSource = CreateObject("Scripting.Dictionary")
    Dim dictPulseInfo As Object: Set dictPulseInfo = CreateObject("Scripting.Dictionary")

    Dim i As Long, tRow As Long, startR As Long, obsR As Long, qRow As Long
    Dim tNameAr As String, tID As String, status As String, sysKey As String
    Dim targetDate As String, cellVal As String, fPath As String, kw As String
    Dim actD As Boolean, clrF As Boolean, normalCellSource As Range
    Dim pulseColIdx As Long, cN As String, cQ As Long, tR As String, oMsg As String
    Dim bgC As Long, clsK As Variant, dIdx As Long, hIdx As Long, rIdx As Long

    ' --- 2. RESET ---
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

    ' --- 3. LOADING SETTINGS & DICTIONARIES ---
    pulseColIdx = 3

    ' Teachers
    For i = 1 To tblTeachers.ListRows.Count
        tID = Trim(tblTeachers.DataBodyRange(i, 6).Value)
        tNameAr = Trim(tblTeachers.DataBodyRange(i, 8).Value)
        status = LCase(Trim(tblTeachers.DataBodyRange(i, 10).Value))
        If tID <> "" Then
            dictIDToName(tID) = tNameAr
            dictTeacherStatus(tNameAr) = status
            Set dictTeacherFormatCell(tNameAr) = tblTeachers.DataBodyRange(i, 9)
            If status = "yes" Then
                dictTeacherQuota(tNameAr) = 0
            End If
        End If
    Next i

    ' Classes, Quotas and Pulse
    For i = 1 To tblClasses.ListRows.Count
        cN = Trim(tblClasses.DataBodyRange(i, 1).Value)
        If cN <> "" Then
            ' COLUMN CHANGE: From 4 to 5
            dictClassQuotaRef(cN) = val(tblClasses.DataBodyRange(i, 5).Value)
            dictPulseInfo(cN) = Trim(tblClasses.DataBodyRange(i, pulseColIdx).Value)
        End If
    Next i

    Dim daysArrArabic(0 To 4) As String
    For i = 1 To 5
        daysArrArabic(i - 1) = tblDays.DataBodyRange(i, 2).Value
    Next i
    
    Application.ScreenUpdating = False

    ' --- 4. SCANNING EXTERNAL FILES (MULTI-FILE MERGE) ---
    fPath = ThisWorkbook.Path
    targetDate = Trim(wsM.Range("B3").Text)
    If InStr(1, targetDate, "From ", vbTextCompare) > 0 Then
        targetDate = Trim(Mid(targetDate, InStr(targetDate, "From ") + 5, 10))
    End If

    Dim fObj As Object, wbSrc As Workbook, srcWs As Worksheet, sysText As String
    For Each fObj In fso.GetFolder(fPath).Files
        If LCase(fso.GetExtensionName(fObj.Path)) = "xlsx" And fObj.Name <> ThisWorkbook.Name Then
            Set wbSrc = Workbooks.Open(fObj.Path, UpdateLinks:=False, ReadOnly:=True)
            Set srcWs = wbSrc.Sheets(1)
            sysText = srcWs.Range("F2").Value
            Dim extID As String: extID = ""
            If InStr(sysText, "-") > 0 Then
                extID = Trim(Mid(sysText, InStrRev(sysText, "-") + 1))
            End If
            
            Dim fileOwner As String: fileOwner = "File: " & fObj.Name
            If dictIDToName.Exists(extID) Then
                fileOwner = dictIDToName(extID)
            End If
            
            If InStr(1, srcWs.Range("F5").Text, targetDate) > 0 Then
                For dIdx = 0 To 4
                    For hIdx = 2 To 5
                        Dim colMap As Long: colMap = Choose(hIdx, 0, 5, 7, 8, 9)
                        cellVal = Trim(srcWs.Cells(dIdx + 11, colMap).Value)
                        If cellVal <> "" Then
                            Dim lines As Variant
                            lines = Split(cellVal, vbLf)

                            If lines(0) = "RLG" Then
                                cellVal = Replace(cellVal, "RLG" & vbLf, "")
                                If UBound(lines) >= 1 Then
                                    clsK = Trim(lines(1))
                                Else
                                    clsK = Trim(lines(0))
                                End If
                            Else
                                If UBound(lines) >= 1 Then
                                    clsK = Trim(lines(1))
                                Else
                                    clsK = Trim(lines(0))
                                End If
                                
                                ' ÈÏÇíÉ ÝÍÕ ÇáßáãÇÊ ÇáãÝÊÇÍíÉ Ýí ÌÏæá ÇáÃáæÇä
                                Dim foundKeyword As Boolean: foundKeyword = False
                                Dim rx As Long
                                Dim tempKW As String
                                
                                For rx = 1 To tblColors.ListRows.Count
                                    tempKW = Trim(tblColors.DataBodyRange(rx, 1).Value)
                                    If tempKW <> "" And LCase(tempKW) <> "normal" Then
                                        If InStr(1, cellVal, tempKW, vbTextCompare) > 0 Then
                                            foundKeyword = True
                                            Exit For
                                        End If
                                    End If
                                Next rx
                                
                                ' ÅÐÇ áã íÌÏ ÃíÇð ãä ÇáßáãÇÊ ÇáãÝÊÇÍíÉ¡ íÖÚ ÇáÊäÈíå ÇáÃÍãÑ
                                If foundKeyword = False Then
                                    cellVal = "ALERT_RED" & vbLf & cellVal
                                End If
                            End If
                            dictClassFoundSource(clsK) = fileOwner
                            dictClassCount(clsK) = dictClassCount(clsK) + 1
                            
                            If dictIDToName.Exists(extID) Then
                                tNameAr = dictIDToName(extID)
                                sysKey = tNameAr & "|" & dIdx & "|" & hIdx
                                If dictAllData.Exists(sysKey) Then
                                    dictAllData(sysKey) = dictAllData(sysKey) & vbLf & "--" & vbLf & cellVal
                                Else
                                    dictAllData(sysKey) = cellVal
                                End If
                            End If
                        End If
                    Next hIdx
                Next dIdx
            End If
            wbSrc.Close False
        End If
    Next fObj

    ' --- 5. LOADING MANUAL SCHEDULE (WITH LOCATION) ---
    On Error Resume Next
    Set tblManual = wsS.ListObjects("Manual_Schedule")
    On Error GoTo 0
    
    If Not tblManual Is Nothing Then
        For i = 1 To tblManual.ListRows.Count
            Dim mCls As String: mCls = Trim(tblManual.DataBodyRange(i, 1).Value)
            Dim mDay As String: mDay = Trim(tblManual.DataBodyRange(i, 2).Value)
            Dim mPrd As Long: mPrd = val(tblManual.DataBodyRange(i, 3).Value)
            Dim mTch As String: mTch = Trim(tblManual.DataBodyRange(i, 4).Value)
            Dim mLoc As String: mLoc = Trim(tblManual.DataBodyRange(i, 5).Value)
            
            If mDay <> "" And mTch <> "" Then
                Dim dNum As Long: dNum = -1
                For dIdx = 0 To 4
                    If daysArrArabic(dIdx) = mDay Then
                        dNum = dIdx
                        Exit For
                    End If
                Next dIdx
                
                If dNum <> -1 And mPrd >= 2 And mPrd <= 5 Then
                    sysKey = mTch & "|" & dNum & "|" & mPrd
                    Dim manualCombined As String: manualCombined = mCls & IIf(mLoc <> "", vbLf & mLoc, "")
                    If dictAllData.Exists(sysKey) Then
                        dictAllData(sysKey) = dictAllData(sysKey) & vbLf & "--" & vbLf & manualCombined
                    Else
                        dictAllData(sysKey) = manualCombined
                    End If
                    dictClassCount(mCls) = dictClassCount(mCls) + 1
                End If
            End If
        Next i
    End If

    ' --- 6. BUILD MAIN SCHEDULE ---
    tRow = 6
    For dIdx = 0 To 4
        startR = tRow: actD = False
        For i = 1 To tblTeachers.ListRows.Count
            tNameAr = Trim(tblTeachers.DataBodyRange(i, 8).Value)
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
                            Dim finalVal As String: finalVal = dictAllData(sysKey)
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
                            Dim checkLines As Variant: checkLines = Split(.Value, vbLf)
                            Dim clsNameForComment As String
                            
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
        ' COLUMN CHANGE: From 4 to 5 (Quota)
        cQ = val(tblClasses.DataBodyRange(i, 5).Value)
        ' COLUMN CHANGE: From 3 to 4 (Teacher)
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

    ' --- 8. TEACHER COUNTER ---
    wsM.Range("I5:J5").Value = Array("Teacher", "Count")
    wsM.Range("I5:J5").Interior.Color = RGB(31, 78, 120)
    wsM.Range("I5:J5").Font.Color = vbWhite
    wsM.Range("I5:J5").HorizontalAlignment = xlCenter
    wsM.Range("I5:J5").VerticalAlignment = xlCenter
    qRow = 6
    For i = 1 To tblTeachers.ListRows.Count
        tNameAr = Trim(tblTeachers.DataBodyRange(i, 8).Value)
        If dictTeacherStatus(tNameAr) = "yes" Then
            wsM.Cells(qRow, 9).Value = tNameAr
            dictTeacherFormatCell(tNameAr).Copy
            wsM.Cells(qRow, 9).PasteSpecial xlPasteFormats
            wsM.Cells(qRow, 10).Value = dictTeacherQuota(tNameAr)
            wsM.Range("I" & qRow & ":J" & qRow).Borders.LineStyle = xlContinuous
            qRow = qRow + 1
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
    
    Application.ScreenUpdating = True
End Sub
-------------------------------------------------------------------------------
