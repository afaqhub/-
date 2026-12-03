Attribute VB_Name = "Weekly_Extras"
Option Explicit

' =====================================================================
'  WEEKLY EXTRAS
'  Called by the Weekly_Schedule macro after the schedule is built.
'    1. History         : every run is added to the sheet "Lessons_History" (one row per lesson)
'    2. Changes         : what changed compared with the previous week
'    3. Conflicts       : room conflicts + a teacher in two classes at the same time
'    4. Teacher_Schedules : one printable page per teacher (AW + CC + manual together)
'    5. Dashboard       : a dashboard sheet inside Excel
'    6. Religion_Dashboard.html : the same dashboard as a web page (same folder as the workbook)
'  All text written into sheets is built from character codes, so this file
'  is pure ASCII and works on an English-language PC.
' =====================================================================

Private Const SH_HIS As String = "Lessons_History"   ' not "History": Excel reserves that name
Private Const SH_CHG As String = "Changes"
Private Const SH_CON As String = "Conflicts"
Private Const SH_TSC As String = "Teacher_Schedules"
Private Const SH_DSH As String = "Dashboard"
Private Const SH_SET As String = "Import_Settings"
Private Const HTML_NAME As String = "Religion_Dashboard.html"
Private Const MAX_WEEKS As Long = 60
Private Const XL_UP As Long = -4162
Private Const INSTITUTE As String = "Technical Studies Institute, Dhahran 31932"   ' same line as in the system export

' ---- context received from the main macro ----
Private x_WeekText As String
Private x_WeekKey As String
Private x_WeekSerial As Double
Private x_Out As Collection
Private x_All As Collection
Private x_Alerts As Collection
Private x_WsM As Object
Private x_Anchor As Object
Private x_Days(0 To 4) As String
Private x_Times(1 To 7) As String
Private x_ColRLG As Long
Private x_OldMain As Boolean
Private x_ColHQ As Long
Private x_ColOth As Long
Private x_HtmlPath As String
Private x_Errs As String
Private x_Stamp As String

' ---- teachers / classes ----
Private x_NT As Long
Private x_TN() As String
Private x_TRoom() As String
Private x_TOn() As Boolean
Private x_TCol() As Long
Private x_TID() As String
Private x_TIdx As Object
Private x_NC As Long
Private x_CN() As String
Private x_CT() As String
Private x_CPlan() As Long
Private x_CStu() As String
Private x_CPulse() As String
Private x_CIdx As Object

' ---- this week's lessons (sorted: teacher, day, period) ----
Private o_N As Long
Private o_T() As String
Private o_D() As Long
Private o_P() As Long
Private o_C() As String
Private o_S() As String
Private o_R() As String
Private o_Src() As String

' ---- previous week's lessons ----
Private p_N As Long
Private p_T() As String
Private p_D() As Long
Private p_P() As Long
Private p_C() As String
Private p_S() As String
Private p_R() As String

' ---- history (all weeks, the current one included after the update) ----
Private h_N As Long
Private h_W() As Double
Private h_D() As Long
Private h_P() As Long
Private h_T() As String
Private h_C() As String
Private h_S() As String
Private h_R() As String
Private h_Src() As String
Private x_OldRows As Long
Private x_OldCur As Long

' ---- weeks ----
Private x_NW As Long
Private x_WkS() As Double
Private x_WkTot() As Long

' ---- results ----
Private x_HasPrev As Boolean
Private x_PrevSerial As Double
Private x_Chg As Collection
Private x_RoomConf As Collection
Private x_Dbl As Collection
Private x_ConfOther As Long
Private x_NIgn As Long
Private x_Ign() As String
Private cv_Tot() As Long
Private cv_Now() As Long
Private cv_Pct() As Double


' =====================================================================
'  ENTRY POINT  (called with Application.Run from the main macro)
' =====================================================================
Public Function Extras_Run(ByVal ctx As Object) As String
    On Error GoTo Fatal
    Application.ScreenUpdating = False
    x_Errs = ""
    x_Stamp = Format(Now, "yyyy-mm-dd hh:nn")
    LoadCtx ctx
    Set x_Anchor = x_WsM
    LoadOut
    StepHistory
    StepConflicts
    StepAggregates
    StepDashboard
    StepTeachers
    StepChanges
    StepConflictSheet
    StepScheduleButton
    StepHtml
    Extras_Run = BuildMessage()
    Application.ScreenUpdating = True
    Exit Function
Fatal:
    x_Errs = x_Errs & "General: " & Err.Description & vbLf
    Extras_Run = BuildMessage()
End Function

Private Function BuildMessage() As String
    Dim s As String
    s = AR("1575 1604 1587 1580 1604 32 1575 1604 1578 1585 1575 1603 1605 1610") & ": " & AR("1581 1615 1601 1592 32 1575 1604 1571 1587 1576 1608 1593") & " (" & o_N & " " & AR("1581 1589 1577") & ") " & AR("1548") & " " & AR("1575 1604 1571 1587 1575 1576 1610 1593 32 1575 1604 1605 1587 1580 1617 1604 1577") & ": " & x_NW
    If x_HasPrev Then
        s = s & vbLf & AR("1575 1604 1578 1594 1610 1610 1585 1575 1578 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602") & ": " & x_Chg.Count
    Else
        s = s & vbLf & AR("1604 1575 32 1610 1608 1580 1583 32 1571 1587 1576 1608 1593 32 1587 1575 1576 1602 32 1604 1604 1605 1602 1575 1585 1606 1577 32 1576 1593 1583")
    End If
    s = s & vbLf & AR("1578 1593 1575 1585 1590 32 1575 1604 1602 1575 1593 1575 1578 32 1608 1575 1604 1605 1583 1585 1587 1610 1606") & ": " & (x_RoomConf.Count + x_Dbl.Count)
    s = s & vbLf & AR("1604 1608 1581 1577 32 1575 1604 1608 1610 1576") & ": " & HTML_NAME
    If x_OldMain Then s = s & vbLf & vbLf & AR("1578 1606 1576 1610 1607 58 32 1608 1581 1583 1577 32 87 101 101 107 108 121 95 83 99 104 101 100 117 108 101 49 32 1602 1583 1610 1605 1577 1548 32 1601 1604 1575 32 1578 1592 1607 1585 32") & _
        AR("1571 1608 1602 1575 1578 32 1575 1604 1581 1589 1589 32 49 32 1608 54 32 1608 55 46 32 1575 1587 1578 1576 1583 1604 1607 1575 32 1576 1570 1582 1585 32 1606 1587 1582 1577 46")
    If x_Errs <> "" Then s = s & vbLf & vbLf & "Errors:" & vbLf & x_Errs
    BuildMessage = s
End Function


' =====================================================================
'  SMALL HELPERS
' =====================================================================
Private Function AR(ByVal codes As String) As String
    Dim parts() As String, i As Long, res As String
    parts = Split(codes, " ")
    For i = 0 To UBound(parts)
        If Len(parts(i)) > 0 Then res = res & ChrW(CLng(parts(i)))
    Next i
    AR = res
End Function

Private Function CellX(ByVal x As Variant) As String
    Dim s As String
    If IsError(x) Then Exit Function
    If IsNull(x) Then Exit Function
    If IsEmpty(x) Then Exit Function
    s = CStr(x)
    s = Replace(s, ChrW(160), " ")
    CellX = Trim$(s)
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

' JavaScript string literal, pure ASCII (non-ASCII becomes \uXXXX)
Private Function JQ(ByVal s As String) As String
    Dim i As Long, a As Long, o As String, ch As String
    For i = 1 To Len(s)
        ch = Mid$(s, i, 1)
        a = AscW(ch)
        If a < 0 Then a = a + 65536
        Select Case a
            Case 39: o = o & "\'"
            Case 92: o = o & "\\"
            Case 10: o = o & "\n"
            Case 13: o = o & ""
            Case 9: o = o & " "
            Case 60: o = o & "<"
            Case 62: o = o & ">"
            Case 38: o = o & "&"
            Case 32 To 126: o = o & ch
            Case Else: o = o & "\u" & Right$("0000" & Hex$(a), 4)
        End Select
    Next i
    JQ = "'" & o & "'"
End Function

Private Function HexCol(ByVal c As Long) As String
    Dim r As Long, g As Long, b As Long
    r = c And 255
    g = (c \ 256) And 255
    b = (c \ 65536) And 255
    HexCol = "#" & Right$("0" & Hex$(r), 2) & Right$("0" & Hex$(g), 2) & Right$("0" & Hex$(b), 2)
End Function

Private Function Tint(ByVal c As Long) As Long
    Dim r As Long, g As Long, b As Long
    r = c And 255
    g = (c \ 256) And 255
    b = (c \ 65536) And 255
    Tint = RGB(CLng(255 - (255 - r) * 0.55), CLng(255 - (255 - g) * 0.55), CLng(255 - (255 - b) * 0.55))
End Function

Private Function FontFor(ByVal c As Long) As Long
    Dim r As Long, g As Long, b As Long
    r = c And 255
    g = (c \ 256) And 255
    b = (c \ 65536) And 255
    If (r * 299 + g * 587 + b * 114) / 1000 > 150 Then
        FontFor = 0
    Else
        FontFor = 16777215
    End If
End Function

Private Function KeyToSerial(ByVal wk As String) As Double
    Dim a() As String
    If wk = "" Then Exit Function
    a = Split(wk, "/")
    If UBound(a) <> 2 Then Exit Function
    If Not (IsNumeric(a(0)) And IsNumeric(a(1)) And IsNumeric(a(2))) Then Exit Function
    KeyToSerial = CDbl(DateSerial(CLng(a(2)), CLng(a(0)), CLng(a(1))))
End Function

Private Function DayAr(ByVal d As Long) As String
    Select Case d
        Case 0: DayAr = AR("1575 1604 1571 1581 1583")
        Case 1: DayAr = AR("1575 1604 1575 1579 1606 1610 1606")
        Case 2: DayAr = AR("1575 1604 1579 1604 1575 1579 1575 1569")
        Case 3: DayAr = AR("1575 1604 1571 1585 1576 1593 1575 1569")
        Case 4: DayAr = AR("1575 1604 1582 1605 1610 1587")
        Case Else: DayAr = "?"
    End Select
End Function

Private Function DayFromText(ByVal s As String) As Long
    Dim i As Long, t As String
    s = Trim$(s)
    For i = 0 To 4
        If s = DayAr(i) Then
            DayFromText = i
            Exit Function
        End If
    Next i
    t = LCase$(Left$(s, 3))
    Select Case t
        Case "sun": DayFromText = 0
        Case "mon": DayFromText = 1
        Case "tue": DayFromText = 2
        Case "wed": DayFromText = 3
        Case "thu": DayFromText = 4
        Case Else: DayFromText = 0
    End Select
End Function

Private Function SlotTxt(ByVal d As Long, ByVal p As Long) As String
    SlotTxt = DayAr(d) & " - " & AR("1575 1604 1581 1589 1577") & " " & p
End Function

Private Function SlotRoom(ByVal d As Long, ByVal p As Long, ByVal r As String) As String
    SlotRoom = SlotTxt(d, p)
    If r <> "" Then SlotRoom = SlotRoom & " (" & r & ")"
End Function

Private Function SrcAr(ByVal s As String) As String
    If s = "Manual" Then
        SrcAr = AR("1610 1583 1608 1610")
    Else
        SrcAr = s
    End If
End Function

Private Function ToSerial(ByVal x As Variant, ByRef w As Double) As Boolean
    If IsError(x) Then Exit Function
    If IsEmpty(x) Then Exit Function
    If IsDate(x) Then
        w = CDbl(CDate(x))
        ToSerial = True
    ElseIf IsNumeric(x) Then
        w = CDbl(x)
        ToSerial = (w > 30000)
    End If
End Function

Private Function TeacherOrder(ByVal nm As String) As Long
    If x_TIdx.Exists(nm) Then
        TeacherOrder = x_TIdx(nm)
    Else
        TeacherOrder = 900
    End If
End Function

Private Function TeacherColor(ByVal i As Long) As Long
    Dim c As Long
    c = x_TCol(i)
    If c = 16777215 Or c < 0 Or c = 0 Then
        c = CLng(Choose((i Mod 8) + 1, RGB(158, 197, 232), RGB(244, 177, 131), RGB(169, 209, 142), RGB(255, 217, 102), RGB(201, 179, 230), RGB(248, 165, 181), RGB(143, 211, 200), RGB(215, 196, 158)))
    End If
    TeacherColor = c
End Function

Private Function NewSheet(ByVal nm As String) As Object
    Dim ws As Object
    On Error Resume Next
    Application.DisplayAlerts = False
    ThisWorkbook.Worksheets(nm).Delete
    Application.DisplayAlerts = True
    On Error GoTo 0
    Set ws = ThisWorkbook.Worksheets.Add(After:=x_Anchor)
    ws.Name = nm
    On Error Resume Next
    ws.DisplayRightToLeft = False      ' the workbook's sheets are right-to-left: the new sheets read left to right like the system export
    On Error GoTo 0
    Set x_Anchor = ws
    Set NewSheet = ws
End Function

' merged cell block on one row ; returns the range for formatting
Private Function PutM(ws As Object, ByVal r As Long, ByVal c1 As Long, ByVal c2 As Long, ByVal v As Variant) As Object
    Dim rg As Object
    Set rg = ws.Range(ws.Cells(r, c1), ws.Cells(r, c2))
    If c2 > c1 Then rg.Merge
    ws.Cells(r, c1).Value = v
    rg.HorizontalAlignment = xlCenter
    rg.VerticalAlignment = xlCenter
    rg.WrapText = True
    Set PutM = rg
End Function

Private Sub BoxIt(rg As Object, ByVal clr As Long)
    rg.Borders.LineStyle = 1
    rg.Borders.Color = clr
End Sub

Private Sub HdrStyle(rg As Object)
    rg.Interior.Color = RGB(31, 78, 120)
    rg.Font.Color = RGB(255, 255, 255)
    rg.Font.Bold = True
    rg.HorizontalAlignment = xlCenter
    rg.VerticalAlignment = xlCenter
    rg.WrapText = True
End Sub

Private Sub SecTitle(ws As Object, ByVal r As Long, ByVal c1 As Long, ByVal c2 As Long, ByVal txt As String)
    Dim rg As Object
    Set rg = PutM(ws, r, c1, c2, txt)
    rg.Font.Bold = True
    rg.Font.Size = 13
    rg.Font.Color = RGB(31, 78, 120)
    rg.HorizontalAlignment = xlCenter
    rg.Borders(9).LineStyle = 1
    rg.Borders(9).Weight = -4138
    rg.Borders(9).Color = RGB(31, 78, 120)
End Sub

Private Sub HAdd(ByVal w As Double, ByVal d As Long, ByVal p As Long, ByVal t As String, ByVal c As String, _
                 ByVal s As String, ByVal r As String, ByVal src As String)
    h_N = h_N + 1
    If h_N > UBound(h_W) Then
        ReDim Preserve h_W(1 To UBound(h_W) + 1000)
        ReDim Preserve h_D(1 To UBound(h_D) + 1000)
        ReDim Preserve h_P(1 To UBound(h_P) + 1000)
        ReDim Preserve h_T(1 To UBound(h_T) + 1000)
        ReDim Preserve h_C(1 To UBound(h_C) + 1000)
        ReDim Preserve h_S(1 To UBound(h_S) + 1000)
        ReDim Preserve h_R(1 To UBound(h_R) + 1000)
        ReDim Preserve h_Src(1 To UBound(h_Src) + 1000)
    End If
    h_W(h_N) = w: h_D(h_N) = d: h_P(h_N) = p: h_T(h_N) = t
    h_C(h_N) = c: h_S(h_N) = s: h_R(h_N) = r: h_Src(h_N) = src
End Sub


' =====================================================================
'  CONTEXT
' =====================================================================
Private Sub LoadCtx(ByVal ctx As Object)
    Dim v As Variant, i As Long, n As Long, tb As Object, nm As String, en As String

    x_WeekText = CStr(ctx("week"))
    x_WeekKey = CStr(ctx("key"))
    x_WeekSerial = KeyToSerial(x_WeekKey)
    Set x_Out = ctx("out")
    Set x_All = ctx("all")
    Set x_Alerts = ctx("alerts")
    Set x_WsM = ctx("wsM")
    v = ctx("days")
    For i = 0 To 4
        x_Days(i) = CStr(v(i))
    Next i
    v = ctx("times")
    For i = 1 To 7
        x_Times(i) = ""
    Next i
    x_OldMain = False
    If UBound(v) >= 6 Then
        For i = 1 To 7
            x_Times(i) = CStr(v(i - 1))
        Next i
    Else
        ' an older Weekly_Schedule1 module only hands over the times of periods 2-5
        x_OldMain = True
        For i = 0 To UBound(v)
            If i + 2 <= 7 Then x_Times(i + 2) = CStr(v(i))
        Next i
    End If
    LoadPalette ctx
    x_HtmlPath = ThisWorkbook.Path & Application.PathSeparator & HTML_NAME

    ' teachers (same table the schedule uses)
    Set tb = ctx("tblT")
    n = tb.ListRows.Count
    ReDim x_TN(1 To n + 1)
    ReDim x_TRoom(1 To n + 1)
    ReDim x_TOn(1 To n + 1)
    ReDim x_TCol(1 To n + 1)
    ReDim x_TID(1 To n + 1)
    Set x_TIdx = CreateObject("Scripting.Dictionary")
    x_NT = 0
    For i = 1 To n
        en = CellX(tb.DataBodyRange(i, 7).Value)
        nm = CellX(tb.DataBodyRange(i, 8).Value)
        If nm = "" Then nm = en
        If nm <> "" Then
            x_NT = x_NT + 1
            x_TN(x_NT) = nm
            x_TRoom(x_NT) = CellX(tb.DataBodyRange(i, 5).Value)
            x_TOn(x_NT) = (LCase$(CellX(tb.DataBodyRange(i, 10).Value)) = "yes")
            x_TCol(x_NT) = tb.DataBodyRange(i, 9).Interior.Color
            x_TID(x_NT) = CellX(tb.DataBodyRange(i, 6).Value)
            x_TIdx(nm) = x_NT
        End If
    Next i

    ' classes (Class_Data)
    Set tb = ctx("tblC")
    n = tb.ListRows.Count
    ReDim x_CN(1 To n + 1)
    ReDim x_CT(1 To n + 1)
    ReDim x_CPlan(1 To n + 1)
    ReDim x_CStu(1 To n + 1)
    ReDim x_CPulse(1 To n + 1)
    Set x_CIdx = CreateObject("Scripting.Dictionary")
    x_NC = 0
    For i = 1 To n
        nm = CellX(tb.DataBodyRange(i, 1).Value)
        If nm <> "" Then
            x_NC = x_NC + 1
            x_CN(x_NC) = nm
            x_CT(x_NC) = CellX(tb.DataBodyRange(i, 4).Value)
            x_CPlan(x_NC) = CLng(Val(CellX(tb.DataBodyRange(i, 5).Value)))
            x_CStu(x_NC) = CellX(tb.DataBodyRange(i, 8).Value)
            x_CPulse(x_NC) = CellX(tb.DataBodyRange(i, 3).Value)
            x_CIdx(nm) = x_NC
        End If
    Next i

    Set x_Chg = New Collection
    Set x_RoomConf = New Collection
    Set x_Dbl = New Collection
    x_HasPrev = False
    x_ConfOther = 0
    h_N = 0
    ReDim h_W(1 To 1000)
    ReDim h_D(1 To 1000)
    ReDim h_P(1 To 1000)
    ReDim h_T(1 To 1000)
    ReDim h_C(1 To 1000)
    ReDim h_S(1 To 1000)
    ReDim h_R(1 To 1000)
    ReDim h_Src(1 To 1000)
End Sub

' colours of the lessons in the teacher pages: RLG = the "Normal" colour of the schedule, HQ = light blue
Private Sub LoadPalette(ByVal ctx As Object)
    Dim tb As Object, i As Long
    x_ColRLG = RGB(241, 194, 50)
    x_ColHQ = RGB(189, 215, 238)
    x_ColOth = RGB(217, 217, 217)
    On Error Resume Next
    Set tb = ctx("tblCol")
    If tb Is Nothing Then Exit Sub
    For i = 1 To tb.ListRows.Count
        If LCase$(CellX(tb.DataBodyRange(i, 1).Value)) = "normal" Then
            x_ColRLG = tb.DataBodyRange(i, 2).Interior.Color
            Exit For
        End If
    Next i
End Sub

' this week's department lessons -> arrays sorted by teacher / day / period
Private Sub LoadOut()
    Dim it As Variant, k As Long, i As Long, j As Long, n As Long, tmp As Long
    Dim rT() As String, rD() As Long, rP() As Long, rC() As String, rS() As String, rR() As String, rSrc() As String
    Dim key() As Double, ord() As Long

    n = x_Out.Count
    o_N = n
    ReDim rT(1 To n + 1)
    ReDim rD(1 To n + 1)
    ReDim rP(1 To n + 1)
    ReDim rC(1 To n + 1)
    ReDim rS(1 To n + 1)
    ReDim rR(1 To n + 1)
    ReDim rSrc(1 To n + 1)
    ReDim key(1 To n + 1)
    ReDim ord(1 To n + 1)
    k = 0
    For Each it In x_Out
        k = k + 1
        rT(k) = CStr(it(0))
        rD(k) = CLng(it(1))
        rP(k) = CLng(it(2))
        rC(k) = CStr(it(3))
        rS(k) = CStr(it(4))
        If rS(k) = "" Then rS(k) = "RLG"      ' manual lessons have no subject: they are religion lessons
        rR(k) = CStr(it(5))
        rSrc(k) = CStr(it(6))
        key(k) = TeacherOrder(rT(k)) * 10000# + rD(k) * 100# + rP(k)
        ord(k) = k
    Next it

    For i = 2 To n
        tmp = ord(i)
        j = i - 1
        Do While j >= 1
            If key(ord(j)) > key(tmp) Then
                ord(j + 1) = ord(j)
                j = j - 1
            Else
                Exit Do
            End If
        Loop
        ord(j + 1) = tmp
    Next i

    ReDim o_T(1 To n + 1)
    ReDim o_D(1 To n + 1)
    ReDim o_P(1 To n + 1)
    ReDim o_C(1 To n + 1)
    ReDim o_S(1 To n + 1)
    ReDim o_R(1 To n + 1)
    ReDim o_Src(1 To n + 1)
    For i = 1 To n
        o_T(i) = rT(ord(i))
        o_D(i) = rD(ord(i))
        o_P(i) = rP(ord(i))
        o_C(i) = rC(ord(i))
        o_S(i) = rS(ord(i))
        o_R(i) = rR(ord(i))
        o_Src(i) = rSrc(ord(i))
    Next i
End Sub


' =====================================================================
'  1. HISTORY
' =====================================================================
Private Function HistorySheet() As Object
    Dim ws As Object
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(SH_HIS)
    On Error GoTo 0
    If ws Is Nothing Then
        Set ws = ThisWorkbook.Worksheets.Add(After:=ThisWorkbook.Sheets(ThisWorkbook.Sheets.Count))
        On Error Resume Next
        Err.Clear
        ws.Name = SH_HIS
        If Err.Number <> 0 Then
            Err.Clear
            Application.DisplayAlerts = False
            ws.Delete
            Application.DisplayAlerts = True
            On Error GoTo 0
            Err.Raise 5, , "cannot name the sheet " & SH_HIS
        End If
        On Error GoTo 0
        ws.Range("A1:H1").Value = Array(AR("1575 1604 1571 1587 1576 1608 1593"), AR("1575 1604 1610 1608 1605"), AR("1575 1604 1581 1589 1577"), AR("1575 1604 1605 1583 1585 1587"), AR("1575 1604 1601 1589 1604"), AR("1575 1604 1605 1575 1583 1577"), AR("1575 1604 1602 1575 1593 1577"), AR("1575 1604 1605 1589 1583 1585"))
        HdrStyle ws.Range("A1:H1")
        ws.Columns("A").ColumnWidth = 13
        ws.Columns("B").ColumnWidth = 12
        ws.Columns("C").ColumnWidth = 8
        ws.Columns("D").ColumnWidth = 26
        ws.Columns("E").ColumnWidth = 16
        ws.Columns("F").ColumnWidth = 10
        ws.Columns("G").ColumnWidth = 16
        ws.Columns("H").ColumnWidth = 10
        ws.Tab.Color = RGB(127, 127, 127)
    End If
    Set HistorySheet = ws
End Function

Private Sub ReadHistory(ws As Object)
    Dim last As Long, v As Variant, i As Long, w As Double
    h_N = 0
    x_OldRows = 0
    last = ws.Cells(ws.Rows.Count, 1).End(XL_UP).Row
    If last < 2 Then Exit Sub
    v = ws.Range(ws.Cells(2, 1), ws.Cells(last, 8)).Value
    For i = 1 To UBound(v, 1)
        If ToSerial(v(i, 1), w) Then
            HAdd w, DayFromText(CellX(v(i, 2))), CLng(Val(CellX(v(i, 3)))), CellX(v(i, 4)), CellX(v(i, 5)), CellX(v(i, 6)), CellX(v(i, 7)), CellX(v(i, 8))
        End If
    Next i
    x_OldRows = last - 1
End Sub

Private Sub StepHistory()
    Dim ws As Object, i As Long
    On Error GoTo EH
    If x_WeekSerial <= 0 Then
        x_Errs = x_Errs & "History: the week could not be read, nothing was saved." & vbLf
        Exit Sub
    End If
    Set ws = HistorySheet()
    ReadHistory ws
    ComputeDiff
    ReplaceWeek ws
    Exit Sub
EH:
    x_Errs = x_Errs & "History: " & Err.Description & vbLf
End Sub

' the newest week before this one is the "previous week"; lessons are compared in 5 passes
Private Sub ComputeDiff()
    Dim i As Long, k As Long, ia As Long, ip As Long, pass As Long
    Dim uc() As Boolean, up() As Boolean

    x_HasPrev = False
    x_PrevSerial = 0
    For i = 1 To h_N
        If h_W(i) < x_WeekSerial Then
            If h_W(i) > x_PrevSerial Then x_PrevSerial = h_W(i)
        End If
    Next i
    If x_PrevSerial <= 0 Then Exit Sub
    x_HasPrev = True

    p_N = 0
    ReDim p_T(1 To h_N + 1)
    ReDim p_D(1 To h_N + 1)
    ReDim p_P(1 To h_N + 1)
    ReDim p_C(1 To h_N + 1)
    ReDim p_S(1 To h_N + 1)
    ReDim p_R(1 To h_N + 1)
    For i = 1 To h_N
        If h_W(i) = x_PrevSerial Then
            p_N = p_N + 1
            p_T(p_N) = h_T(i)
            p_D(p_N) = h_D(i)
            p_P(p_N) = h_P(i)
            p_C(p_N) = h_C(i)
            p_S(p_N) = h_S(i)
            p_R(p_N) = h_R(i)
        End If
    Next i

    ReDim uc(1 To o_N + 1)
    ReDim up(1 To p_N + 1)
    For pass = 1 To 5
        For ia = 1 To o_N
            If Not uc(ia) Then
                For ip = 1 To p_N
                    If Not up(ip) Then
                        If DiffMatch(pass, ia, ip) Then
                            uc(ia) = True
                            up(ip) = True
                            DiffEmit pass, ia, ip
                            Exit For
                        End If
                    End If
                Next ip
            End If
        Next ia
    Next pass
    For ia = 1 To o_N
        If Not uc(ia) Then
            x_Chg.Add Array("added", o_T(ia), o_C(ia), "", SlotRoom(o_D(ia), o_P(ia), o_R(ia)), "")
        End If
    Next ia
    For ip = 1 To p_N
        If Not up(ip) Then
            x_Chg.Add Array("removed", p_T(ip), p_C(ip), SlotRoom(p_D(ip), p_P(ip), p_R(ip)), "", "")
        End If
    Next ip
End Sub

Private Function DiffMatch(ByVal pass As Long, ByVal a As Long, ByVal b As Long) As Boolean
    Select Case pass
        Case 1
            DiffMatch = (o_T(a) = p_T(b) And o_C(a) = p_C(b) And o_D(a) = p_D(b) And o_P(a) = p_P(b) And o_S(a) = p_S(b) And o_R(a) = p_R(b))
        Case 2
            DiffMatch = (o_T(a) = p_T(b) And o_C(a) = p_C(b) And o_D(a) = p_D(b) And o_P(a) = p_P(b))
        Case 3
            DiffMatch = (o_T(a) = p_T(b) And o_C(a) = p_C(b))
        Case 4
            DiffMatch = (o_C(a) = p_C(b) And o_D(a) = p_D(b) And o_P(a) = p_P(b))
        Case 5
            DiffMatch = (o_C(a) = p_C(b))
    End Select
End Function

Private Sub DiffEmit(ByVal pass As Long, ByVal a As Long, ByVal b As Long)
    Dim note As String, f As String, t As String
    f = SlotRoom(p_D(b), p_P(b), p_R(b))
    t = SlotRoom(o_D(a), o_P(a), o_R(a))
    Select Case pass
        Case 1
            ' identical lesson: nothing to report
        Case 2
            If o_R(a) <> p_R(b) Then note = AR("1575 1604 1602 1575 1593 1577") & ": " & p_R(b) & " > " & o_R(a)
            If o_S(a) <> p_S(b) Then
                If note <> "" Then note = note & " " & AR("1548") & " "
                note = note & AR("1575 1604 1605 1575 1583 1577") & ": " & p_S(b) & " > " & o_S(a)
            End If
            x_Chg.Add Array("changed", o_T(a), o_C(a), f, t, note)
        Case 3
            x_Chg.Add Array("moved", o_T(a), o_C(a), f, t, "")
        Case 4, 5
            x_Chg.Add Array("teacher", o_T(a), o_C(a), f, t, AR("1603 1575 1606 32 1593 1606 1583") & ": " & p_T(b))
    End Select
End Sub

' writes this week's lessons into History (replacing an older run of the same week)
Private Sub ReplaceWeek(ws As Object)
    Dim nB As Long, nA As Long, i As Long, k As Long, total As Long
    Dim arr() As Variant, last As Long, oldCur As Long

    oldCur = 0
    For i = 1 To h_N
        If h_W(i) = x_WeekSerial Then oldCur = oldCur + 1
    Next i

    ' rebuild the arrays: older weeks, this week, newer weeks
    Dim nW() As Double, nD() As Long, nP() As Long, nT() As String, nC() As String, nS() As String, nR() As String, nSr() As String
    total = h_N - oldCur + o_N
    ReDim nW(1 To total + 1)
    ReDim nD(1 To total + 1)
    ReDim nP(1 To total + 1)
    ReDim nT(1 To total + 1)
    ReDim nC(1 To total + 1)
    ReDim nS(1 To total + 1)
    ReDim nR(1 To total + 1)
    ReDim nSr(1 To total + 1)
    k = 0
    For i = 1 To h_N
        If h_W(i) < x_WeekSerial Then
            k = k + 1
            nW(k) = h_W(i): nD(k) = h_D(i): nP(k) = h_P(i): nT(k) = h_T(i)
            nC(k) = h_C(i): nS(k) = h_S(i): nR(k) = h_R(i): nSr(k) = h_Src(i)
        End If
    Next i
    For i = 1 To o_N
        k = k + 1
        nW(k) = x_WeekSerial: nD(k) = o_D(i): nP(k) = o_P(i): nT(k) = o_T(i)
        nC(k) = o_C(i): nS(k) = o_S(i): nR(k) = o_R(i): nSr(k) = o_Src(i)
    Next i
    For i = 1 To h_N
        If h_W(i) > x_WeekSerial Then
            k = k + 1
            nW(k) = h_W(i): nD(k) = h_D(i): nP(k) = h_P(i): nT(k) = h_T(i)
            nC(k) = h_C(i): nS(k) = h_S(i): nR(k) = h_R(i): nSr(k) = h_Src(i)
        End If
    Next i
    If k <> total Then Err.Raise 5, , "history row count mismatch"

    If total > 0 Then
        ReDim arr(1 To total, 1 To 8)
        For i = 1 To total
            arr(i, 1) = nW(i)
            arr(i, 2) = DayAr(nD(i))
            arr(i, 3) = nP(i)
            arr(i, 4) = nT(i)
            arr(i, 5) = nC(i)
            arr(i, 6) = nS(i)
            arr(i, 7) = nR(i)
            arr(i, 8) = nSr(i)
        Next i
        ws.Range("A2").Resize(total, 8).Value = arr
        ws.Range("A2").Resize(total, 1).NumberFormat = "yyyy-mm-dd"
        ws.Range("A2").Resize(total, 1).HorizontalAlignment = xlCenter
        ws.Range("B2").Resize(total, 2).HorizontalAlignment = xlCenter
        ws.Range("H2").Resize(total, 1).HorizontalAlignment = xlCenter
    End If
    last = x_OldRows + 1
    If last > total + 1 Then ws.Range(ws.Cells(total + 2, 1), ws.Cells(last, 8)).ClearContents

    ' keep the in-memory history equal to the sheet
    h_N = total
    ReDim h_W(1 To total + 1)
    ReDim h_D(1 To total + 1)
    ReDim h_P(1 To total + 1)
    ReDim h_T(1 To total + 1)
    ReDim h_C(1 To total + 1)
    ReDim h_S(1 To total + 1)
    ReDim h_R(1 To total + 1)
    ReDim h_Src(1 To total + 1)
    For i = 1 To total
        h_W(i) = nW(i): h_D(i) = nD(i): h_P(i) = nP(i): h_T(i) = nT(i)
        h_C(i) = nC(i): h_S(i) = nS(i): h_R(i) = nR(i): h_Src(i) = nSr(i)
    Next i

    On Error Resume Next
    If Not ws.AutoFilterMode Then ws.Range("A1:H1").AutoFilter
    On Error GoTo 0
End Sub


' =====================================================================
'  2. CONFLICTS
' =====================================================================
Private Sub EnsureRoomTable(ws As Object)
    Dim lo As Object
    On Error Resume Next
    Set lo = ws.ListObjects("RoomsIgnore")
    If lo Is Nothing Then
        ws.Range("L2:M3").Merge
        ws.Range("L2").Value = AR("1602 1575 1593 1575 1578 32 1578 1615 1587 1578 1579 1606 1609 32 1605 1606 32 1601 1581 1589 32 1575 1604 1578 1593 1575 1585 1590 58 32 1575 1603 1578 1576 32 1580 1586 1569 1611 1575 32 1605 1606 32") & _
        AR("1575 1587 1605 32 1575 1604 1602 1575 1593 1577 32 40 1605 1579 1604 32 65 117 100 105 116 111 114 105 117 109 41 32 1601 1604 1575 32 1578 1615 1593 1583 1617 32 1575 1604 1602 1575 1593 1577 32") & _
        AR("1605 1578 1593 1575 1585 1590 1577 32 1573 1584 1575 32 1575 1587 1578 1582 1583 1605 1607 1575 32 1571 1603 1579 1585 32 1605 1606 32 1601 1589 1604 32 1601 1610 32 1575 1604 1608 1602 1578 32") & _
        AR("1606 1601 1587 1607 46")
        ws.Range("L2").WrapText = True
        ws.Range("L2").VerticalAlignment = xlTop
        ws.Range("L5:M5").Value = Array("Room (part of the name)", "Note")
        ws.Range("L6:M6").Value = Array("Auditorium", "Used by several classes at once")
        Set lo = ws.ListObjects.Add(1, ws.Range("L5:M9"), , 1)
        lo.Name = "RoomsIgnore"
        lo.TableStyle = "TableStyleMedium2"
        ws.Columns("K").ColumnWidth = 3
        ws.Columns("L").ColumnWidth = 28
        ws.Columns("M").ColumnWidth = 36
    End If
End Sub

Private Sub LoadRoomIgnore()
    Dim ws As Object, lo As Object, i As Long, a As String
    x_NIgn = 0
    ReDim x_Ign(1 To 30)
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(SH_SET)
    On Error GoTo 0
    If ws Is Nothing Then
        x_NIgn = 1
        x_Ign(1) = "AUDITORIUM"
        Exit Sub
    End If
    EnsureRoomTable ws
    On Error Resume Next
    Set lo = ws.ListObjects("RoomsIgnore")
    On Error GoTo 0
    If lo Is Nothing Then
        x_NIgn = 1
        x_Ign(1) = "AUDITORIUM"
        Exit Sub
    End If
    For i = 1 To lo.ListRows.Count
        a = UCase$(CellX(lo.DataBodyRange(i, 1).Value))
        If a <> "" And x_NIgn < 30 Then
            x_NIgn = x_NIgn + 1
            x_Ign(x_NIgn) = a
        End If
    Next i
End Sub

Private Function RoomIgnored(ByVal rm As String) As Boolean
    Dim i As Long
    rm = UCase$(rm)
    For i = 1 To x_NIgn
        If InStr(1, rm, x_Ign(i), vbBinaryCompare) > 0 Then
            RoomIgnored = True
            Exit Function
        End If
    Next i
End Function

Private Sub StepConflicts()
    Dim it As Variant, key As Variant, rm As String, k As String, tag As String
    Dim dCls As Object, dN As Object, dOurs As Object, dTxt As Object, dRoom As Object, dDay As Object, dPer As Object, dTch As Object, dTn As Object
    Dim i As Long, n As Long, d2 As Object, d3 As Object, cl As String

    On Error GoTo EH
    LoadRoomIgnore
    Set dCls = CreateObject("Scripting.Dictionary")
    Set dN = CreateObject("Scripting.Dictionary")
    Set dOurs = CreateObject("Scripting.Dictionary")
    Set dTxt = CreateObject("Scripting.Dictionary")
    Set dRoom = CreateObject("Scripting.Dictionary")
    Set dDay = CreateObject("Scripting.Dictionary")
    Set dPer = CreateObject("Scripting.Dictionary")
    Set dTch = CreateObject("Scripting.Dictionary")
    Set dTn = CreateObject("Scripting.Dictionary")

    ' --- rooms : every lesson of the exports (all departments) ---
    For Each it In x_All
        rm = CStr(it(2))
        If rm <> "" Then
            If Not RoomIgnored(rm) Then
                k = CStr(it(0)) & "|" & CStr(it(1)) & "|" & UCase$(rm)
                tag = "|" & CStr(it(3)) & "|"
                If Not dCls.Exists(k) Then
                    dCls(k) = ""
                    dN(k) = 0
                    dOurs(k) = False
                    dTxt(k) = ""
                    dRoom(k) = rm
                    dDay(k) = CLng(it(0))
                    dPer(k) = CLng(it(1))
                    dTch(k) = ""
                    dTn(k) = 0
                End If
                If InStr(1, dCls(k), tag, vbBinaryCompare) = 0 Then
                    dCls(k) = dCls(k) & tag
                    dN(k) = dN(k) + 1
                    If dTxt(k) <> "" Then dTxt(k) = dTxt(k) & " + "
                    dTxt(k) = dTxt(k) & CStr(it(3)) & " (" & CStr(it(4)) & ", " & CStr(it(6)) & ")"
                End If
                tag = "|" & CStr(it(4)) & "|"
                If InStr(1, dTch(k), tag, vbBinaryCompare) = 0 Then
                    dTch(k) = dTch(k) & tag
                    dTn(k) = dTn(k) + 1
                End If
                If CBool(it(7)) Then dOurs(k) = True
            End If
        End If
    Next it
    For Each key In dN.Keys
        If dN(key) > 1 And dTn(key) > 1 Then
            If dOurs(key) Then
                x_RoomConf.Add Array(dDay(key), dPer(key), dRoom(key), dTxt(key))
            Else
                x_ConfOther = x_ConfOther + 1
            End If
        End If
    Next key

    ' --- a teacher of the department in two classes at the same time ---
    Set d2 = CreateObject("Scripting.Dictionary")
    Set d3 = CreateObject("Scripting.Dictionary")
    For i = 1 To o_N
        k = o_T(i) & "|" & o_D(i) & "|" & o_P(i)
        cl = "|" & o_C(i) & "|"
        If Not d2.Exists(k) Then
            d2(k) = ""
            d3(k) = ""
        End If
        If InStr(1, d2(k), cl, vbBinaryCompare) = 0 Then
            d2(k) = d2(k) & cl
            If d3(k) <> "" Then d3(k) = d3(k) & " + "
            d3(k) = d3(k) & o_C(i)
        End If
    Next i
    For Each key In d3.Keys
        If InStr(1, d3(key), " + ", vbBinaryCompare) > 0 Then
            n = InStr(1, key, "|", vbBinaryCompare)
            Dim parts() As String
            parts = Split(CStr(key), "|")
            x_Dbl.Add Array(parts(0), CLng(parts(1)), CLng(parts(2)), d3(key))
        End If
    Next key
    Exit Sub
EH:
    x_Errs = x_Errs & "Conflicts: " & Err.Description & vbLf
End Sub


' =====================================================================
'  3. NUMBERS FOR THE DASHBOARD
' =====================================================================
Private Sub StepAggregates()
    Dim dW As Object, i As Long, j As Long, k As Long, key As Variant, tmp As Double, idx As Object
    Dim cfirst() As Long
    On Error GoTo EH
    Set dW = CreateObject("Scripting.Dictionary")
    For i = 1 To h_N
        If dW.Exists(CStr(h_W(i))) Then
            dW(CStr(h_W(i))) = dW(CStr(h_W(i))) + 1
        Else
            dW(CStr(h_W(i))) = 1
        End If
    Next i
    x_NW = dW.Count
    ReDim x_WkS(1 To x_NW + 1)
    ReDim x_WkTot(1 To x_NW + 1)
    k = 0
    For i = 1 To h_N
        If i = 1 Then
            k = 1
            x_WkS(1) = h_W(1)
        Else
            For j = 1 To k
                If x_WkS(j) = h_W(i) Then Exit For
            Next j
            If j > k Then
                k = k + 1
                x_WkS(k) = h_W(i)
            End If
        End If
    Next i
    ' ascending order
    For i = 2 To x_NW
        tmp = x_WkS(i)
        j = i - 1
        Do While j >= 1
            If x_WkS(j) > tmp Then
                x_WkS(j + 1) = x_WkS(j)
                j = j - 1
            Else
                Exit Do
            End If
        Loop
        x_WkS(j + 1) = tmp
    Next i
    For i = 1 To x_NW
        x_WkTot(i) = dW(CStr(x_WkS(i)))
    Next i

    ' class coverage : lessons recorded / lessons expected since the class first appeared
    Set idx = CreateObject("Scripting.Dictionary")
    For i = 1 To x_NW
        idx(CStr(x_WkS(i))) = i
    Next i
    ReDim cv_Tot(1 To x_NC + 1)
    ReDim cv_Now(1 To x_NC + 1)
    ReDim cv_Pct(1 To x_NC + 1)
    ReDim cfirst(1 To x_NC + 1)
    For i = 1 To h_N
        If x_CIdx.Exists(h_C(i)) Then
            k = x_CIdx(h_C(i))
            cv_Tot(k) = cv_Tot(k) + 1
            j = idx(CStr(h_W(i)))
            If cfirst(k) = 0 Then
                cfirst(k) = j
            ElseIf j < cfirst(k) Then
                cfirst(k) = j
            End If
        End If
    Next i
    For i = 1 To o_N
        If x_CIdx.Exists(o_C(i)) Then
            If o_P(i) >= 2 And o_P(i) <= 5 Then
                k = x_CIdx(o_C(i))
                cv_Now(k) = cv_Now(k) + 1
            End If
        End If
    Next i
    For k = 1 To x_NC
        cv_Pct(k) = -1
        If cfirst(k) > 0 And x_CPlan(k) > 0 Then
            cv_Pct(k) = cv_Tot(k) / (x_CPlan(k) * (x_NW - cfirst(k) + 1))
        End If
    Next k
    Exit Sub
EH:
    x_Errs = x_Errs & "Aggregates: " & Err.Description & vbLf
End Sub

Private Function CountTeacher(ByVal nm As String) As Long
    Dim i As Long, n As Long
    For i = 1 To o_N
        If o_T(i) = nm Then n = n + 1
    Next i
    CountTeacher = n
End Function

Private Function AlertCount(ByVal sev As String) As Long
    Dim it As Variant, n As Long
    For Each it In x_Alerts
        If CStr(it(0)) = sev Then n = n + 1
    Next it
    AlertCount = n
End Function


' =====================================================================
'  4. DASHBOARD (Excel)
' =====================================================================
Private Sub KpiTile(ws As Object, ByVal r As Long, ByVal c As Long, ByVal lbl As String, ByVal v As String, ByVal note As String, ByVal clr As Long)
    Dim rg As Object, bx As Object
    Set rg = PutM(ws, r, c, c + 3, lbl)
    rg.Font.Size = 10
    rg.Font.Color = RGB(102, 119, 137)
    Set rg = PutM(ws, r + 1, c, c + 3, v)
    rg.Font.Size = 26
    rg.Font.Bold = True
    rg.Font.Color = clr
    Set rg = PutM(ws, r + 2, c, c + 3, note)
    rg.Font.Size = 9
    rg.Font.Color = RGB(102, 119, 137)
    Set bx = ws.Range(ws.Cells(r, c), ws.Cells(r + 2, c + 3))
    bx.Interior.Color = RGB(245, 247, 250)
    bx.Borders(7).LineStyle = 1
    bx.Borders(7).Weight = 4
    bx.Borders(7).Color = clr
    bx.Borders(8).LineStyle = 1
    bx.Borders(8).Color = RGB(221, 228, 236)
    bx.Borders(9).LineStyle = 1
    bx.Borders(9).Color = RGB(221, 228, 236)
    bx.Borders(10).LineStyle = 1
    bx.Borders(10).Color = RGB(221, 228, 236)
End Sub

Private Sub MakeChart(ws As Object, ByVal tl As String, ByVal br As String, ByVal src As String, ByVal ctype As Long, ByVal ttl As String, ByVal clr As Long)
    Dim co As Object, ch As Object, a As Object, b As Object
    On Error Resume Next
    Set a = ws.Range(tl)
    Set b = ws.Range(br)
    Set co = ws.ChartObjects.Add(a.Left, a.Top, b.Left + b.Width - a.Left, b.Top + b.Height - a.Top)
    Set ch = co.Chart
    ch.ChartType = ctype
    ch.SetSourceData ws.Range(src)
    ch.HasTitle = True
    ch.ChartTitle.Text = ttl
    ch.HasLegend = False
    ch.SeriesCollection(1).Format.Fill.ForeColor.RGB = clr
    ch.SeriesCollection(1).Format.Line.ForeColor.RGB = clr
    ch.SeriesCollection(1).HasDataLabels = True
End Sub

Private Sub StepDashboard()
    Dim ws As Object, rg As Object, r As Long, i As Long, k As Long, c As Long, d As Long, p As Long
    Dim nAct As Long, nWith As Long, n As Long, tt As Long, hi As Long, md As Long, prevN As Long
    Dim dOcc As Object, key As String, txt As String, it As Variant, lim As Long, row0 As Long
    Dim ord() As Long, tmp As Long, j As Long, bar As String, nb As Long

    On Error GoTo EH
    Set ws = NewSheet(SH_DSH)
    ws.Tab.Color = RGB(31, 78, 120)
    ws.Columns("A").ColumnWidth = 2
    ws.Range("B:Y").ColumnWidth = 5.6
    ws.Columns("Z").ColumnWidth = 2
    ws.Range("AB:AG").ColumnWidth = 14

    Set rg = PutM(ws, 2, 2, 25, AR("1604 1608 1581 1577 32 1605 1578 1575 1576 1593 1577 32 1602 1587 1605 32 1575 1604 1583 1610 1606"))
    rg.Interior.Color = RGB(31, 78, 120)
    rg.Font.Color = RGB(255, 255, 255)
    rg.Font.Size = 22
    rg.Font.Bold = True
    ws.Rows(2).RowHeight = 38
    Set rg = PutM(ws, 3, 2, 25, AR("1575 1604 1571 1587 1576 1608 1593") & ": " & x_WeekText & "      |      " & AR("1570 1582 1585 32 1578 1581 1583 1610 1579") & ": " & x_Stamp)
    rg.Interior.Color = RGB(221, 235, 247)
    rg.Font.Color = RGB(31, 78, 120)
    rg.Font.Bold = True
    Set rg = PutM(ws, 4, 2, 25, AR("1575 1601 1578 1581 32 1604 1608 1581 1577 32 1575 1604 1608 1610 1576 32 40 1589 1601 1581 1577 32 72 84 77 76 32 1601 1610 32 1605 1580 1604 1583 32 1575 1604 1605 1604 1601 41"))
    On Error Resume Next
    ws.Hyperlinks.Add ws.Cells(4, 2), x_HtmlPath, , , AR("1575 1601 1578 1581 32 1604 1608 1581 1577 32 1575 1604 1608 1610 1576 32 40 1589 1601 1581 1577 32 72 84 77 76 32 1601 1610 32 1605 1580 1604 1583 32 1575 1604 1605 1604 1601 41")
    On Error GoTo EH
    rg.HorizontalAlignment = xlCenter

    ' ---- numbers ----
    For i = 1 To x_NT
        If x_TOn(i) Then
            nAct = nAct + 1
            If CountTeacher(x_TN(i)) > 0 Then nWith = nWith + 1
        End If
    Next i
    hi = AlertCount("High")
    md = AlertCount("Medium")
    prevN = 0
    For i = 1 To x_NW
        If x_WkS(i) = x_PrevSerial Then prevN = x_WkTot(i)
    Next i

    ' ---- tiles (rows 6-8) ----
    If x_HasPrev Then
        txt = IIf(o_N - prevN >= 0, "+", "") & (o_N - prevN) & " " & AR("1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602")
    Else
        txt = AR("1604 1575 32 1610 1608 1580 1583 32 1571 1587 1576 1608 1593 32 1587 1575 1576 1602")
    End If
    KpiTile ws, 6, 2, AR("1593 1583 1583 32 1575 1604 1581 1589 1589"), CStr(o_N), txt, RGB(31, 78, 120)
    KpiTile ws, 6, 6, AR("1575 1604 1605 1583 1585 1587 1608 1606 32 1575 1604 1584 1610 1606 32 1604 1607 1605 32 1581 1589 1589"), nWith & " / " & nAct, AR("1605 1606 32 1575 1604 1605 1583 1585 1587 1610 1606 32 1575 1604 1605 1601 1593 1617 1604 1610 1606"), RGB(47, 128, 184)
    If x_HasPrev Then
        KpiTile ws, 6, 10, AR("1575 1604 1578 1594 1610 1610 1585 1575 1578 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602"), CStr(x_Chg.Count), IIf(x_Chg.Count > 0, AR("1585 1575 1580 1593 32 1602 1587 1605 32 1575 1604 1578 1594 1610 1610 1585 1575 1578"), AR("1604 1575 32 1578 1594 1610 1610 1585 1575 1578")), RGB(142, 68, 173)
    Else
        KpiTile ws, 6, 10, AR("1575 1604 1578 1594 1610 1610 1585 1575 1578 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602"), "-", AR("1578 1592 1607 1585 32 1576 1593 1583 32 1578 1587 1580 1610 1604 32 1571 1587 1576 1608 1593 1610 1606"), RGB(142, 68, 173)
    End If
    KpiTile ws, 6, 14, AR("1578 1606 1576 1610 1607 1575 1578 32 1575 1604 1575 1587 1578 1610 1585 1575 1583"), CStr(hi + md), hi & " " & AR("1605 1607 1605") & " " & AR("1548") & " " & md & " " & AR("1605 1578 1608 1587 1591"), RGB(194, 124, 14)
    n = x_RoomConf.Count + x_Dbl.Count
    KpiTile ws, 6, 18, AR("1578 1593 1575 1585 1590 32 1575 1604 1602 1575 1593 1575 1578 32 1608 1575 1604 1605 1583 1585 1587 1610 1606"), CStr(n), IIf(n > 0, AR("1585 1575 1580 1593 32 1602 1587 1605 32 1575 1604 1578 1606 1576 1610 1607 1575 1578"), AR("1604 1575 32 1578 1593 1575 1585 1590 1575 1578")), IIf(n > 0, RGB(192, 57, 43), RGB(30, 142, 90))
    KpiTile ws, 6, 22, AR("1571 1587 1575 1576 1610 1593 32 1605 1587 1580 1617 1604 1577"), CStr(x_NW), AR("1601 1610 32 1575 1604 1587 1580 1604 32 1575 1604 1578 1585 1575 1603 1605 1610"), RGB(30, 142, 90)
    ws.Rows(7).RowHeight = 40

    ' ---- chart data (columns AB:AF, away from the page) ----
    ws.Range("AB10:AC10").Value = Array(AR("1575 1604 1605 1583 1585 1587"), AR("1575 1604 1581 1589 1589"))
    r = 10
    For i = 1 To x_NT
        If x_TOn(i) Then
            r = r + 1
            ws.Cells(r, 28).Value = x_TN(i)
            ws.Cells(r, 29).Value = CountTeacher(x_TN(i))
        End If
    Next i
    nb = r
    ws.Range("AE10:AF10").Value = Array(AR("1575 1604 1571 1587 1576 1608 1593"), AR("1575 1604 1581 1589 1589"))
    r = 10
    For i = IIf(x_NW > 12, x_NW - 11, 1) To x_NW
        r = r + 1
        ws.Cells(r, 31).Value = Format(x_WkS(i), "m/d")
        ws.Cells(r, 32).Value = x_WkTot(i)
    Next i
    ws.Range("AB10:AF" & r).Font.Color = RGB(150, 150, 150)
    ws.Range("AB9").Value = AR("1576 1610 1575 1606 1575 1578 32 1575 1604 1585 1587 1608 1605 32 40 1604 1575 32 1578 1593 1583 1617 1604 1607 1575 41")
    ws.Range("AB9").Font.Color = RGB(150, 150, 150)

    SecTitle ws, 10, 2, 13, AR("1581 1589 1589 32 1603 1604 32 1605 1583 1585 1587 32 1607 1584 1575 32 1575 1604 1571 1587 1576 1608 1593")
    SecTitle ws, 10, 14, 25, AR("1593 1583 1583 32 1575 1604 1581 1589 1589 32 1593 1576 1585 32 1575 1604 1571 1587 1575 1576 1610 1593")
    MakeChart ws, "B11", "M25", "AB10:AC" & nb, 57, AR("1581 1589 1589 32 1603 1604 32 1605 1583 1585 1587"), RGB(47, 128, 184)
    MakeChart ws, "N11", "Y25", "AE10:AF" & r, 65, AR("1593 1583 1583 32 1575 1604 1581 1589 1589 32 1601 1610 32 1575 1604 1571 1587 1576 1608 1593"), RGB(31, 78, 120)

    ' ---- weekly map (teachers x 20 slots) ----
    SecTitle ws, 27, 2, 25, AR("1575 1604 1582 1585 1610 1591 1577 32 1575 1604 1571 1587 1576 1608 1593 1610 1577 58 32 1603 1604 32 1582 1604 1610 1577 32 1605 1604 1608 1617 1606 1577 32 1578 1593 1606 1610 32 1581 1589 1577")
    Set rg = ws.Range("B28:E29")
    rg.Merge
    ws.Range("B28").Value = AR("1575 1604 1605 1583 1585 1587")
    HdrStyle rg
    For d = 0 To 4
        Set rg = PutM(ws, 28, 6 + d * 4, 9 + d * 4, DayAr(d))
        HdrStyle rg
        For p = 2 To 5
            ws.Cells(29, 6 + d * 4 + p - 2).Value = p
        Next p
    Next d
    HdrStyle ws.Range("F29:Y29")
    Set dOcc = CreateObject("Scripting.Dictionary")
    For i = 1 To o_N
        If o_P(i) >= 2 And o_P(i) <= 5 Then
            key = o_T(i) & "|" & o_D(i) & "|" & o_P(i)
            If dOcc.Exists(key) Then
                dOcc(key) = dOcc(key) + 1
            Else
                dOcc(key) = 1
            End If
        End If
    Next i
    r = 29
    For i = 1 To x_NT
        If x_TOn(i) Then
            r = r + 1
            Set rg = PutM(ws, r, 2, 5, x_TN(i))
            rg.HorizontalAlignment = xlLeft
            rg.Font.Bold = True
            rg.Font.Size = 10
            rg.Borders(7).LineStyle = 1
            rg.Borders(7).Weight = 4
            rg.Borders(7).Color = TeacherColor(i)
            For d = 0 To 4
                For p = 2 To 5
                    c = 6 + d * 4 + p - 2
                    key = x_TN(i) & "|" & d & "|" & p
                    If dOcc.Exists(key) Then
                        If dOcc(key) > 1 Then
                            ws.Cells(r, c).Interior.Color = RGB(231, 76, 60)
                        Else
                            ws.Cells(r, c).Interior.Color = TeacherColor(i)
                        End If
                    Else
                        ws.Cells(r, c).Interior.Color = RGB(245, 247, 250)
                    End If
                Next p
            Next d
            ws.Rows(r).RowHeight = 20
        End If
    Next i
    Set rg = ws.Range(ws.Cells(28, 2), ws.Cells(r, 25))
    BoxIt rg, RGB(255, 255, 255)
    row0 = r + 2

    ' ---- changes ----
    SecTitle ws, row0, 2, 25, AR("1605 1575 32 1575 1604 1584 1610 32 1578 1594 1610 1617 1585 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602")
    r = row0 + 1
    If Not x_HasPrev Then
        Set rg = PutM(ws, r, 2, 25, AR("1604 1575 32 1610 1608 1580 1583 32 1571 1587 1576 1608 1593 32 1587 1575 1576 1602 32 1601 1610 32 1575 1604 1587 1580 1604 46 32 1587 1578 1592 1607 1585 32 1575 1604 1605 1602 1575 1585 1606 1577 32") & _
        AR("1576 1593 1583 32 1578 1587 1580 1610 1604 32 1571 1587 1576 1608 1593 1610 1606 46"))
        rg.Font.Color = RGB(102, 119, 137)
        r = r + 1
    ElseIf x_Chg.Count = 0 Then
        Set rg = PutM(ws, r, 2, 25, AR("1604 1575 32 1578 1608 1580 1583 32 1578 1594 1610 1610 1585 1575 1578 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602 46"))
        rg.Font.Color = RGB(30, 142, 90)
        r = r + 1
    Else
        HdrStyle PutM(ws, r, 2, 4, AR("1575 1604 1606 1608 1593"))
        HdrStyle PutM(ws, r, 5, 10, AR("1575 1604 1605 1583 1585 1587"))
        HdrStyle PutM(ws, r, 11, 14, AR("1575 1604 1601 1589 1604"))
        HdrStyle PutM(ws, r, 15, 25, AR("1575 1604 1578 1601 1575 1589 1610 1604"))
        r = r + 1
        lim = 10
        k = 0
        For Each it In x_Chg
            k = k + 1
            If k <= lim Then
                PutM ws, r, 2, 4, KindAr(CStr(it(0)))
                PutM ws, r, 5, 10, CStr(it(1))
                PutM ws, r, 11, 14, CStr(it(2))
                txt = ""
                If CStr(it(3)) <> "" Then txt = AR("1605 1606") & ": " & CStr(it(3))
                If CStr(it(4)) <> "" Then
                    If txt <> "" Then txt = txt & "  >  "
                    txt = txt & AR("1573 1604 1609") & ": " & CStr(it(4))
                End If
                If CStr(it(5)) <> "" Then txt = txt & "   |   " & CStr(it(5))
                PutM ws, r, 15, 25, txt
                ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Interior.Color = KindColor(CStr(it(0)))
                ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Font.Color = RGB(255, 255, 255)
                ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Font.Bold = True
                ws.Range(ws.Cells(r, 5), ws.Cells(r, 25)).Font.Size = 10
                ws.Rows(r).RowHeight = 30
                r = r + 1
            End If
        Next it
        If x_Chg.Count > lim Then
            Set rg = PutM(ws, r, 2, 25, (x_Chg.Count - lim) & " " & AR("1578 1594 1610 1610 1585 1611 1575 32 1570 1582 1585 1548 32 1585 1575 1580 1593 32 1608 1585 1602 1577 32 67 104 97 110 103 101 115"))
            rg.Font.Color = RGB(102, 119, 137)
            r = r + 1
        End If
        BoxIt ws.Range(ws.Cells(row0 + 1, 2), ws.Cells(r - 1, 25)), RGB(221, 228, 236)
    End If
    row0 = r + 1

    ' ---- alerts and conflicts ----
    SecTitle ws, row0, 2, 25, AR("1575 1604 1578 1606 1576 1610 1607 1575 1578 32 1608 1575 1604 1578 1593 1575 1585 1590 1575 1578")
    r = row0 + 1
    HdrStyle PutM(ws, r, 2, 4, AR("1575 1604 1588 1583 1577"))
    HdrStyle PutM(ws, r, 5, 10, AR("1575 1604 1576 1606 1583"))
    HdrStyle PutM(ws, r, 11, 25, AR("1575 1604 1578 1601 1575 1589 1610 1604"))
    r = r + 1
    n = 0
    For Each it In x_RoomConf
        n = n + 1
        If n <= 12 Then
            PutM ws, r, 2, 4, AR("1578 1593 1575 1585 1590 32 1602 1575 1593 1577")
            PutM ws, r, 5, 10, CStr(it(2)) & " / " & SlotTxt(CLng(it(0)), CLng(it(1)))
            PutM ws, r, 11, 25, CStr(it(3))
            ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Interior.Color = RGB(192, 57, 43)
            ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Font.Color = RGB(255, 255, 255)
            ws.Range(ws.Cells(r, 5), ws.Cells(r, 25)).Font.Size = 10
            ws.Rows(r).RowHeight = 30
            r = r + 1
        End If
    Next it
    For Each it In x_Dbl
        n = n + 1
        If n <= 12 Then
            PutM ws, r, 2, 4, AR("1605 1583 1585 1587 32 1601 1610 32 1601 1589 1604 1610 1606")
            PutM ws, r, 5, 10, CStr(it(0)) & " / " & SlotTxt(CLng(it(1)), CLng(it(2)))
            PutM ws, r, 11, 25, CStr(it(3))
            ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Interior.Color = RGB(192, 57, 43)
            ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Font.Color = RGB(255, 255, 255)
            ws.Range(ws.Cells(r, 5), ws.Cells(r, 25)).Font.Size = 10
            ws.Rows(r).RowHeight = 30
            r = r + 1
        End If
    Next it
    For Each it In x_Alerts
        If CStr(it(0)) <> "Info" Then
            n = n + 1
            If n <= 12 Then
                PutM ws, r, 2, 4, IIf(CStr(it(0)) = "High", AR("1605 1607 1605"), AR("1605 1578 1608 1587 1591"))
                PutM ws, r, 5, 10, CStr(it(1)) & " / " & CStr(it(2))
                PutM ws, r, 11, 25, CStr(it(3))
                ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Interior.Color = IIf(CStr(it(0)) = "High", RGB(192, 57, 43), RGB(194, 124, 14))
                ws.Range(ws.Cells(r, 2), ws.Cells(r, 4)).Font.Color = RGB(255, 255, 255)
                ws.Range(ws.Cells(r, 5), ws.Cells(r, 25)).Font.Size = 10
                ws.Rows(r).RowHeight = 30
                r = r + 1
            End If
        End If
    Next it
    If n = 0 Then
        Set rg = PutM(ws, r, 2, 25, AR("1604 1575 32 1578 1608 1580 1583 32 1578 1606 1576 1610 1607 1575 1578 32 1605 1607 1605 1577 32 1608 1604 1575 32 1578 1593 1575 1585 1590 1575 1578 46"))
        rg.Font.Color = RGB(30, 142, 90)
        r = r + 1
    ElseIf n > 12 Then
        Set rg = PutM(ws, r, 2, 25, (n - 12) & " " & AR("1576 1606 1583 1611 1575 32 1570 1582 1585 1548 32 1585 1575 1580 1593 32 1608 1585 1602 1577 32 73 109 112 111 114 116 95 82 101 112 111 114 116 32 1608 1608 1585 1602 1577 32") & _
        AR("67 111 110 102 108 105 99 116 115"))
        rg.Font.Color = RGB(102, 119, 137)
        r = r + 1
    End If
    BoxIt ws.Range(ws.Cells(row0 + 1, 2), ws.Cells(r - 1, 25)), RGB(221, 228, 236)
    row0 = r + 1

    ' ---- class coverage (worst first) ----
    SecTitle ws, row0, 2, 25, AR("1575 1604 1578 1586 1575 1605 32 1575 1604 1601 1589 1608 1604 32 1576 1575 1604 1581 1589 1589 32 1575 1604 1605 1591 1604 1608 1576 1577 32 40 1578 1585 1575 1603 1605 1610 32 1605 1606 1584 32 1571 1608 1604 32") & _
        AR("1592 1607 1608 1585 32 1604 1604 1601 1589 1604 41")
    r = row0 + 1
    HdrStyle PutM(ws, r, 2, 5, AR("1575 1604 1601 1589 1604"))
    HdrStyle PutM(ws, r, 6, 11, AR("1575 1604 1605 1583 1585 1587"))
    HdrStyle PutM(ws, r, 12, 14, AR("1607 1584 1575 32 1575 1604 1571 1587 1576 1608 1593 32 47 32 1575 1604 1605 1591 1604 1608 1576"))
    HdrStyle PutM(ws, r, 15, 17, AR("1575 1604 1575 1604 1578 1586 1575 1605"))
    HdrStyle PutM(ws, r, 18, 25, AR("1575 1604 1588 1585 1610 1591"))
    r = r + 1
    ReDim ord(1 To x_NC + 1)
    For i = 1 To x_NC
        ord(i) = i
    Next i
    For i = 2 To x_NC
        tmp = ord(i)
        j = i - 1
        Do While j >= 1
            If SortPct(ord(j)) > SortPct(tmp) Then
                ord(j + 1) = ord(j)
                j = j - 1
            Else
                Exit Do
            End If
        Loop
        ord(j + 1) = tmp
    Next i
    lim = 15
    If lim > x_NC Then lim = x_NC
    row0 = r
    For i = 1 To lim
        k = ord(i)
        PutM ws, r, 2, 5, x_CN(k)
        PutM ws, r, 6, 11, x_CT(k)
        PutM ws, r, 12, 14, cv_Now(k) & " / " & x_CPlan(k)
        If cv_Pct(k) >= 0 Then
            PutM ws, r, 15, 17, Format(cv_Pct(k), "0%")
            n = CLng(cv_Pct(k) * 20)
            If n > 20 Then n = 20
            If n < 0 Then n = 0
            bar = String$(n, ChrW(9608))
            Set rg = PutM(ws, r, 18, 25, bar)
            rg.HorizontalAlignment = xlLeft
            If cv_Pct(k) < 0.7 Then
                rg.Font.Color = RGB(192, 57, 43)
            ElseIf cv_Pct(k) < 0.95 Then
                rg.Font.Color = RGB(194, 124, 14)
            Else
                rg.Font.Color = RGB(30, 142, 90)
            End If
        Else
            PutM ws, r, 15, 17, "-"
        End If
        ws.Range(ws.Cells(r, 2), ws.Cells(r, 25)).Font.Size = 10
        r = r + 1
    Next i
    If lim > 0 Then BoxIt ws.Range(ws.Cells(row0 - 1, 2), ws.Cells(r - 1, 25)), RGB(221, 228, 236)
    Set rg = PutM(ws, r, 2, 25, AR("1575 1604 1602 1575 1574 1605 1577 32 1575 1604 1603 1575 1605 1604 1577 32 1601 1610 32 1604 1608 1581 1577 32 1575 1604 1608 1610 1576"))
    rg.Font.Color = RGB(102, 119, 137)
    rg.Font.Size = 9

    On Error Resume Next
    ws.Activate
    ActiveWindow.DisplayGridlines = False
    ActiveWindow.Zoom = 90
    ws.Range("A1").Select
    On Error GoTo 0
    Exit Sub
EH:
    x_Errs = x_Errs & "Dashboard: " & Err.Description & vbLf
End Sub

Private Function SortPct(ByVal k As Long) As Double
    If cv_Pct(k) < 0 Then
        SortPct = 9
    Else
        SortPct = cv_Pct(k)
    End If
End Function

Private Function KindAr(ByVal k As String) As String
    Select Case k
        Case "added": KindAr = AR("1571 1615 1590 1610 1601 1578")
        Case "removed": KindAr = AR("1581 1615 1584 1601 1578")
        Case "moved": KindAr = AR("1575 1606 1578 1602 1604 1578")
        Case "changed": KindAr = AR("1578 1594 1610 1617 1585 1578")
        Case "teacher": KindAr = AR("1578 1594 1610 1617 1585 32 1575 1604 1605 1583 1585 1587")
        Case Else: KindAr = k
    End Select
End Function

Private Function KindColor(ByVal k As String) As Long
    Select Case k
        Case "added": KindColor = RGB(30, 142, 90)
        Case "removed": KindColor = RGB(192, 57, 43)
        Case "moved": KindColor = RGB(47, 128, 184)
        Case "changed": KindColor = RGB(194, 124, 14)
        Case Else: KindColor = RGB(142, 68, 173)
    End Select
End Function


' =====================================================================
'  5. ONE PAGE PER TEACHER  (same look as the system's "staff single week" export)
' =====================================================================
' text of one slot: subject / class / room (several lessons are separated by "--")
Private Function LessonText(ByVal nm As String, ByVal d As Long, ByVal p As Long, ByRef cnt As Long, ByRef subj As String) As String
    Dim i As Long, s As String, one As String
    cnt = 0
    subj = ""
    For i = 1 To o_N
        If o_T(i) = nm And o_D(i) = d And o_P(i) = p Then
            cnt = cnt + 1
            If cnt = 1 Then subj = UCase$(o_S(i))
            one = o_S(i) & vbLf & o_C(i)
            If o_R(i) <> "" Then one = one & vbLf & o_R(i)
            If o_Src(i) = "Manual" Then one = one & vbLf & "[" & AR("1610 1583 1608 1610") & "]"
            If s <> "" Then s = s & vbLf & "--" & vbLf
            s = s & one
        End If
    Next i
    LessonText = s
End Function

Private Function SubjectFill(ByVal subj As String) As Long
    Select Case subj
        Case "RLG": SubjectFill = x_ColRLG
        Case "HQ": SubjectFill = x_ColHQ
        Case Else: SubjectFill = x_ColOth
    End Select
End Function

Private Sub AddButton(ws As Object, ByVal cellAddr As String, ByVal w As Double, ByVal h As Double, ByVal nm As String, ByVal txt As String, ByVal macro As String, ByVal clr As Long)
    Dim a As Object, shp As Object
    On Error Resume Next
    Set a = ws.Range(cellAddr)
    Set shp = ws.Shapes.AddShape(5, a.Left + 3, a.Top + 2, w, h)
    shp.Name = nm
    shp.Fill.ForeColor.RGB = clr
    shp.Line.Visible = 0
    shp.TextFrame2.TextRange.Text = txt
    shp.TextFrame2.TextRange.Font.Size = 11
    shp.TextFrame2.TextRange.Font.Bold = True
    shp.TextFrame2.TextRange.Font.Fill.ForeColor.RGB = RGB(255, 255, 255)
    shp.OnAction = macro
End Sub

Private Function DayEn(ByVal d As Long) As String
    Select Case d
        Case 0: DayEn = "Sunday"
        Case 1: DayEn = "Monday"
        Case 2: DayEn = "Tuesday"
        Case 3: DayEn = "Wednesday"
        Case 4: DayEn = "Thursday"
        Case Else: DayEn = "?"
    End Select
End Function

' One teacher = the table of the system's "staff single week" export (name - id, institute, week, Period 1-7, days).
' Everything under the table (colours legend, counts, classes) is "details": it stays on the sheet but is not exported to PDF.
Private Function TeacherBlock(ws As Object, ByVal t As Long, ByVal r0 As Long, ByVal blockNo As Long) As Long
    Dim r As Long, d As Long, p As Long, i As Long, k As Long, cnt As Long, nm As String, txt As String, sj As String
    Dim rg As Object, nAll As Long, nAW As Long, nCC As Long, nMan As Long, tEnd As Long, rHead As Long, dStart As Long
    Dim dSeen As Object, cl As String, found As Long, plan As Long, known As Boolean, ck As Variant

    nm = x_TN(t)
    r = r0
    txt = nm
    If x_TID(t) <> "" Then txt = nm & " - " & x_TID(t)
    Set rg = PutM(ws, r, 2, 9, txt)
    rg.Font.Name = "Arial"
    rg.Font.Size = 11
    ws.Rows(r).RowHeight = 18
    r = r + 1
    Set rg = PutM(ws, r, 2, 9, INSTITUTE)
    rg.Font.Name = "Arial"
    rg.Font.Size = 9
    ws.Rows(r).RowHeight = 16
    r = r + 1
    ws.Rows(r).RowHeight = 6
    r = r + 1
    Set rg = PutM(ws, r, 2, 9, x_WeekText)
    rg.Font.Name = "Arial"
    rg.Font.Size = 11
    ws.Rows(r).RowHeight = 18
    r = r + 1
    ws.Rows(r).RowHeight = 8
    r = r + 1

    ' --- header : Period n / time ---
    rHead = r
    ws.Range(ws.Cells(r, 2), ws.Cells(r + 1, 2)).Merge
    ws.Range(ws.Cells(r, 2), ws.Cells(r + 1, 2)).Interior.Color = RGB(76, 104, 162)
    For p = 1 To 7
        ws.Cells(r, 2 + p).Value = "Period " & p
        ws.Cells(r + 1, 2 + p).Value = x_Times(p)
    Next p
    Set rg = ws.Range(ws.Cells(r, 3), ws.Cells(r + 1, 9))
    rg.Interior.Color = RGB(158, 182, 228)
    rg.Font.Name = "Tahoma"
    rg.Font.Size = 10
    rg.Font.Bold = True
    rg.Font.Color = RGB(70, 86, 120)
    rg.HorizontalAlignment = xlCenter
    rg.VerticalAlignment = xlCenter
    ws.Rows(r).RowHeight = 35
    ws.Rows(r + 1).RowHeight = 35
    r = r + 2
    ' --- days ---
    For d = 0 To 4
        Set rg = PutM(ws, r, 2, 2, DayEn(d))
        rg.Interior.Color = RGB(158, 182, 228)
        rg.Font.Name = "Tahoma"
        rg.Font.Size = 10
        rg.Font.Bold = True
        rg.Font.Color = RGB(70, 86, 120)
        For p = 1 To 7
            txt = LessonText(nm, d, p, cnt, sj)
            With ws.Cells(r, 2 + p)
                .Value = TX(txt)
                .Font.Name = "Tahoma"
                .Font.Size = 10
                .Font.Color = RGB(128, 128, 128)
                .WrapText = True
                .HorizontalAlignment = xlCenter
                .VerticalAlignment = xlTop
                If cnt = 1 Then
                    .Interior.Color = SubjectFill(sj)
                ElseIf cnt > 1 Then
                    .Interior.Color = RGB(255, 199, 206)
                End If
            End With
        Next p
        ws.Rows(r).RowHeight = 57
        r = r + 1
    Next d
    tEnd = r - 1
    BoxIt ws.Range(ws.Cells(rHead, 2), ws.Cells(tEnd, 9)), RGB(255, 255, 255)

    ' =========== details (not exported) ===========
    dStart = r
    ws.Rows(r).RowHeight = 8
    r = r + 1
    For i = 1 To o_N
        If o_T(i) = nm Then
            nAll = nAll + 1
            Select Case o_Src(i)
                Case "AW": nAW = nAW + 1
                Case "CC": nCC = nCC + 1
                Case "Manual": nMan = nMan + 1
            End Select
        End If
    Next i
    Set rg = PutM(ws, r, 2, 9, AR("1575 1604 1602 1575 1593 1577") & ": " & x_TRoom(t) & "      |      " & AR("1593 1583 1583 32 1575 1604 1581 1589 1589") & ": " & nAll & "      (AW: " & nAW & "   CC: " & nCC & "   " & AR("1610 1583 1608 1610") & ": " & nMan & ")")
    rg.Font.Bold = True
    rg.Font.Size = 10
    rg.Font.Color = RGB(89, 89, 89)
    r = r + 1
    ws.Cells(r, 3).Value = "RLG"
    ws.Cells(r, 3).Interior.Color = x_ColRLG
    ws.Cells(r, 4).Value = "HQ"
    ws.Cells(r, 4).Interior.Color = x_ColHQ
    ws.Cells(r, 5).Value = AR("1605 1575 1583 1577 32 1571 1582 1585 1609")
    ws.Cells(r, 5).Interior.Color = x_ColOth
    Set rg = PutM(ws, r, 6, 7, AR("1571 1603 1579 1585 32 1605 1606 32 1581 1589 1577 32 1601 1610 32 1575 1604 1608 1602 1578 32 1606 1601 1587 1607"))
    rg.Interior.Color = RGB(255, 199, 206)
    Set rg = ws.Range(ws.Cells(r, 3), ws.Cells(r, 7))
    rg.Font.Size = 9
    rg.HorizontalAlignment = xlCenter
    ws.Rows(r).RowHeight = 18
    r = r + 2

    HdrStyle PutM(ws, r, 2, 3, AR("1575 1604 1601 1589 1604"))
    HdrStyle PutM(ws, r, 4, 4, AR("1581 1589 1589 32 1607 1584 1575 32 1575 1604 1571 1587 1576 1608 1593"))
    HdrStyle PutM(ws, r, 5, 5, AR("1575 1604 1605 1591 1604 1608 1576 32 1571 1587 1576 1608 1593 1610 1611 1575"))
    HdrStyle PutM(ws, r, 6, 7, AR("1575 1604 1581 1575 1604 1577"))
    ws.Rows(r).RowHeight = 30
    r = r + 1
    k = r
    Set dSeen = CreateObject("Scripting.Dictionary")
    For i = 1 To x_NC
        If x_CT(i) = nm Then dSeen(x_CN(i)) = 1
    Next i
    For i = 1 To o_N
        If o_T(i) = nm Then
            If Not dSeen.Exists(o_C(i)) Then dSeen(o_C(i)) = 1
        End If
    Next i
    For Each ck In dSeen.Keys
        cl = CStr(ck)
        found = 0
        For i = 1 To o_N
            If o_T(i) = nm And o_C(i) = cl And o_P(i) >= 2 And o_P(i) <= 5 Then found = found + 1
        Next i
        known = x_CIdx.Exists(cl)
        PutM ws, r, 2, 3, cl
        PutM ws, r, 4, 4, found
        If known Then
            plan = x_CPlan(x_CIdx(cl))
            PutM ws, r, 5, 5, plan
            If plan = found Then
                Set rg = PutM(ws, r, 6, 7, AR("1605 1591 1575 1576 1602"))
                rg.Font.Color = RGB(30, 142, 90)
            Else
                Set rg = PutM(ws, r, 6, 7, AR("1585 1575 1580 1593"))
                rg.Font.Color = RGB(194, 124, 14)
            End If
        Else
            PutM ws, r, 5, 5, "-"
            Set rg = PutM(ws, r, 6, 7, AR("1601 1589 1604 32 1594 1610 1585 32 1605 1587 1580 1617 1604"))
            rg.Font.Color = RGB(192, 57, 43)
        End If
        rg.Font.Bold = True
        r = r + 1
    Next ck
    If r > k Then BoxIt ws.Range(ws.Cells(k - 1, 2), ws.Cells(r - 1, 7)), RGB(200, 200, 200)

    ' --- map for the PDF macros (hidden columns AD:AH) + this teacher's button ---
    ws.Cells(4 + blockNo, 30).Value = nm
    ws.Cells(4 + blockNo, 31).Value = r0
    ws.Cells(4 + blockNo, 32).Value = tEnd
    ws.Cells(4 + blockNo, 33).Value = dStart
    ws.Cells(4 + blockNo, 34).Value = r - 1
    AddButton ws, "K" & r0, 120, 24, "btnPdf_" & blockNo, AR("1578 1589 1583 1610 1585 32 1607 1584 1575 32 1575 1604 1605 1583 1585 1587 32 80 68 70"), "Export_Teacher_Pdf_Button", RGB(31, 78, 120)
    TeacherBlock = r + 1
End Function

Private Sub StepTeachers()
    Dim ws As Object, t As Long, r As Long, n As Long
    On Error GoTo EH
    Set ws = NewSheet(SH_TSC)
    ws.Tab.Color = RGB(142, 68, 173)
    ws.Cells.Font.Name = "Tahoma"
    ws.Columns("A").ColumnWidth = 2
    ws.Columns("B").ColumnWidth = 13
    ws.Range("C:I").ColumnWidth = 17
    ws.Columns("J").ColumnWidth = 2
    ws.Columns("K").ColumnWidth = 24
    r = 2
    n = 0
    For t = 1 To x_NT
        If x_TOn(t) Then
            n = n + 1
            r = TeacherBlock(ws, t, r, n)
            On Error Resume Next
            ws.HPageBreaks.Add ws.Cells(r, 1)
            On Error GoTo EH
            r = r + 1
        End If
    Next t
    ' map used by the export macros (columns AD:AH, hidden)
    ws.Range("AD1").Value = x_WeekSerial
    ws.Range("AD2").Value = r - 1
    ws.Range("AD3").Value = n
    ws.Columns("AD:AH").Hidden = True
    AddButton ws, "K2", 150, 28, "btnPdfAll", AR("1578 1589 1583 1610 1585 32 1603 1604 32 1575 1604 1605 1583 1585 1587 1610 1606 32 80 68 70"), "Export_Teachers_Pdf_All", RGB(30, 142, 90)
    AddButton ws, "K4", 150, 28, "btnPdfOne", AR("1578 1589 1583 1610 1585 32 1605 1583 1585 1587 32 1608 1575 1581 1583 32 80 68 70"), "Export_Teacher_Pdf_Ask", RGB(142, 68, 173)
    On Error Resume Next
    ws.PageSetup.PrintArea = "$A$1:$J$" & (r - 1)
    ws.PageSetup.Orientation = 2
    ws.PageSetup.PaperSize = 9
    ws.PageSetup.Zoom = False
    ws.PageSetup.FitToPagesWide = 1
    ws.PageSetup.FitToPagesTall = False
    ws.PageSetup.CenterHorizontally = True
    ws.PageSetup.LeftMargin = 28
    ws.PageSetup.RightMargin = 28
    ws.PageSetup.TopMargin = 28
    ws.PageSetup.BottomMargin = 28
    ws.Activate
    ActiveWindow.DisplayGridlines = False
    ws.Range("A1").Select
    On Error GoTo 0
    Exit Sub
EH:
    x_Errs = x_Errs & "Teacher_Schedules: " & Err.Description & vbLf
End Sub


' =====================================================================
'  6. CHANGES AND CONFLICTS SHEETS
' =====================================================================
Private Sub StepChanges()
    Dim ws As Object, rg As Object, r As Long, it As Variant
    On Error GoTo EH
    Set ws = NewSheet(SH_CHG)
    ws.Tab.Color = RGB(142, 68, 173)
    ws.Columns("A").ColumnWidth = 2
    ws.Columns("B").ColumnWidth = 14
    ws.Columns("C").ColumnWidth = 26
    ws.Columns("D").ColumnWidth = 16
    ws.Columns("E").ColumnWidth = 38
    ws.Columns("F").ColumnWidth = 38
    ws.Columns("G").ColumnWidth = 40
    Set rg = PutM(ws, 2, 2, 7, AR("1605 1575 32 1575 1604 1584 1610 32 1578 1594 1610 1617 1585 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602"))
    rg.Interior.Color = RGB(31, 78, 120)
    rg.Font.Color = RGB(255, 255, 255)
    rg.Font.Size = 18
    rg.Font.Bold = True
    ws.Rows(2).RowHeight = 32
    If x_HasPrev Then
        Set rg = PutM(ws, 3, 2, 7, AR("1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1581 1575 1604 1610") & ": " & Format(x_WeekSerial, "yyyy-mm-dd") & "      |      " & AR("1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602") & ": " & Format(x_PrevSerial, "yyyy-mm-dd"))
    Else
        Set rg = PutM(ws, 3, 2, 7, AR("1604 1575 32 1610 1608 1580 1583 32 1571 1587 1576 1608 1593 32 1587 1575 1576 1602 32 1601 1610 32 1575 1604 1587 1580 1604 46 32 1587 1578 1592 1607 1585 32 1575 1604 1605 1602 1575 1585 1606 1577 32") & _
        AR("1576 1593 1583 32 1578 1587 1580 1610 1604 32 1571 1587 1576 1608 1593 1610 1606 46"))
    End If
    rg.Font.Color = RGB(89, 89, 89)
    r = 5
    If x_HasPrev Then
        If x_Chg.Count = 0 Then
            Set rg = PutM(ws, r, 2, 7, AR("1604 1575 32 1578 1608 1580 1583 32 1578 1594 1610 1610 1585 1575 1578 32 1593 1606 32 1575 1604 1571 1587 1576 1608 1593 32 1575 1604 1587 1575 1576 1602 46"))
            rg.Font.Color = RGB(30, 142, 90)
            rg.Font.Bold = True
        Else
            ws.Range("B" & r & ":G" & r).Value = Array(AR("1575 1604 1606 1608 1593"), AR("1575 1604 1605 1583 1585 1587"), AR("1575 1604 1601 1589 1604"), AR("1605 1606"), AR("1573 1604 1609"), AR("1605 1604 1575 1581 1592 1577"))
            HdrStyle ws.Range("B" & r & ":G" & r)
            r = r + 1
            For Each it In x_Chg
                ws.Cells(r, 2).Value = KindAr(CStr(it(0)))
                ws.Cells(r, 3).Value = TX(CStr(it(1)))
                ws.Cells(r, 4).Value = TX(CStr(it(2)))
                ws.Cells(r, 5).Value = TX(CStr(it(3)))
                ws.Cells(r, 6).Value = TX(CStr(it(4)))
                ws.Cells(r, 7).Value = TX(CStr(it(5)))
                ws.Cells(r, 2).Interior.Color = KindColor(CStr(it(0)))
                ws.Cells(r, 2).Font.Color = RGB(255, 255, 255)
                ws.Cells(r, 2).Font.Bold = True
                r = r + 1
            Next it
            Set rg = ws.Range(ws.Cells(5, 2), ws.Cells(r - 1, 7))
            rg.HorizontalAlignment = xlCenter
            rg.VerticalAlignment = xlCenter
            rg.WrapText = True
            BoxIt rg, RGB(200, 200, 200)
        End If
    End If
    Exit Sub
EH:
    x_Errs = x_Errs & "Changes: " & Err.Description & vbLf
End Sub

Private Sub StepConflictSheet()
    Dim ws As Object, rg As Object, r As Long, it As Variant, r0 As Long, tm As String
    On Error GoTo EH
    Set ws = NewSheet(SH_CON)
    ws.Tab.Color = RGB(192, 57, 43)
    ws.Columns("A").ColumnWidth = 2
    ws.Columns("B").ColumnWidth = 24
    ws.Columns("C").ColumnWidth = 12
    ws.Columns("D").ColumnWidth = 22
    ws.Columns("E").ColumnWidth = 24
    ws.Columns("F").ColumnWidth = 70
    Set rg = PutM(ws, 2, 2, 6, AR("1575 1604 1578 1593 1575 1585 1590 1575 1578"))
    rg.Interior.Color = RGB(31, 78, 120)
    rg.Font.Color = RGB(255, 255, 255)
    rg.Font.Size = 18
    rg.Font.Bold = True
    ws.Rows(2).RowHeight = 32
    Set rg = PutM(ws, 3, 2, 6, AR("1575 1604 1571 1587 1576 1608 1593") & ": " & x_WeekText)
    rg.Font.Color = RGB(89, 89, 89)

    r = 5
    SecTitle ws, r, 2, 6, AR("1578 1593 1575 1585 1590 32 1575 1604 1602 1575 1593 1575 1578 32 40 1601 1589 1604 1575 1606 32 1571 1608 32 1571 1603 1579 1585 32 1601 1610 32 1575 1604 1602 1575 1593 1577 32 1606 1601 1587 1607 1575 32") & _
        AR("1601 1610 32 1608 1602 1578 32 1608 1575 1581 1583 1548 32 1608 1571 1581 1583 1607 1605 1575 32 1605 1606 32 1575 1604 1602 1587 1605 41")
    r = r + 1
    If x_RoomConf.Count = 0 Then
        Set rg = PutM(ws, r, 2, 6, AR("1604 1575 32 1578 1608 1580 1583 32 1578 1593 1575 1585 1590 1575 1578 32 1601 1610 32 1575 1604 1602 1575 1593 1575 1578 46"))
        rg.Font.Color = RGB(30, 142, 90)
        rg.Font.Bold = True
        r = r + 1
    Else
        ws.Range("B" & r & ":F" & r).Value = Array(AR("1575 1604 1610 1608 1605"), AR("1575 1604 1581 1589 1577"), AR("1575 1604 1608 1602 1578"), AR("1575 1604 1602 1575 1593 1577"), AR("1575 1604 1581 1589 1589 32 1575 1604 1605 1578 1593 1575 1585 1590 1577"))
        HdrStyle ws.Range("B" & r & ":F" & r)
        r0 = r
        r = r + 1
        For Each it In x_RoomConf
            ws.Cells(r, 2).Value = DayAr(CLng(it(0)))
            ws.Cells(r, 3).Value = CLng(it(1))
            tm = ""
            If CLng(it(1)) >= 1 And CLng(it(1)) <= 7 Then tm = x_Times(CLng(it(1)))
            ws.Cells(r, 4).Value = TX(tm)
            ws.Cells(r, 5).Value = TX(CStr(it(2)))
            ws.Cells(r, 6).Value = TX(CStr(it(3)))
            r = r + 1
        Next it
        Set rg = ws.Range(ws.Cells(r0, 2), ws.Cells(r - 1, 6))
        rg.HorizontalAlignment = xlCenter
        rg.WrapText = True
        BoxIt rg, RGB(200, 200, 200)
    End If
    If x_ConfOther > 0 Then
        Set rg = PutM(ws, r, 2, 6, AR("1601 1610 32 1575 1604 1580 1583 1608 1604 32 1575 1604 1593 1575 1605") & " " & x_ConfOther & " " & AR("1578 1593 1575 1585 1590 1611 1575 32 1570 1582 1585 32 1601 1610 32 1602 1575 1593 1575 1578 32 1604 1575 32 1578 1582 1589 32 1575 1604 1602 1587 1605 1548 32 1608 1604 1605 32 1578 1615 1593 1585 1590 32") & _
        AR("1607 1606 1575 46"))
        rg.Font.Color = RGB(102, 119, 137)
        r = r + 1
    End If

    r = r + 1
    SecTitle ws, r, 2, 6, AR("1605 1583 1585 1587 32 1605 1606 32 1575 1604 1602 1587 1605 32 1601 1610 32 1601 1589 1604 1610 1606 32 1601 1610 32 1608 1602 1578 32 1608 1575 1581 1583")
    r = r + 1
    If x_Dbl.Count = 0 Then
        Set rg = PutM(ws, r, 2, 6, AR("1604 1575 32 1578 1608 1580 1583 32 1581 1575 1604 1575 1578 46"))
        rg.Font.Color = RGB(30, 142, 90)
        rg.Font.Bold = True
    Else
        ws.Range("B" & r & ":F" & r).Value = Array(AR("1575 1604 1605 1583 1585 1587"), AR("1575 1604 1610 1608 1605"), AR("1575 1604 1581 1589 1577"), AR("1575 1604 1608 1602 1578"), AR("1575 1604 1601 1589 1608 1604"))
        HdrStyle ws.Range("B" & r & ":F" & r)
        r0 = r
        r = r + 1
        For Each it In x_Dbl
            ws.Cells(r, 2).Value = TX(CStr(it(0)))
            ws.Cells(r, 3).Value = DayAr(CLng(it(1)))
            ws.Cells(r, 4).Value = CLng(it(2))
            tm = ""
            If CLng(it(2)) >= 1 And CLng(it(2)) <= 7 Then tm = x_Times(CLng(it(2)))
            ws.Cells(r, 5).Value = TX(tm)
            ws.Cells(r, 6).Value = TX(CStr(it(3)))
            r = r + 1
        Next it
        Set rg = ws.Range(ws.Cells(r0, 2), ws.Cells(r - 1, 6))
        rg.HorizontalAlignment = xlCenter
        rg.WrapText = True
        BoxIt rg, RGB(200, 200, 200)
    End If
    Exit Sub
EH:
    x_Errs = x_Errs & "Conflicts sheet: " & Err.Description & vbLf
End Sub


' =====================================================================
'  7. WEB PAGE (Religion_Dashboard.html next to the workbook)
' =====================================================================
Private Function BuildJson() As String
    Dim s As String, i As Long, w As Long, firstRow As Boolean, p As Long, it As Variant, n As Long, wFrom As Long

    s = "{gen:" & JQ(x_Stamp) & ",cur:" & JQ(Format(x_WeekSerial, "yyyy-mm-dd")) & ",curText:" & JQ(x_WeekText) & ","
    s = s & "days:["
    For i = 0 To 4
        If i > 0 Then s = s & ","
        s = s & JQ(x_Days(i))
    Next i
    s = s & "],times:["
    For p = 1 To 7
        If p > 1 Then s = s & ","
        s = s & JQ(x_Times(p))
    Next p
    s = s & "],pal:{RLG:" & JQ(HexCol(x_ColRLG)) & ",HQ:" & JQ(HexCol(x_ColHQ)) & "}"
    s = s & ",inst:" & JQ(INSTITUTE) & ",teachers:["
    For i = 1 To x_NT
        If i > 1 Then s = s & ","
        s = s & "{n:" & JQ(x_TN(i)) & ",id:" & JQ(x_TID(i)) & ",room:" & JQ(x_TRoom(i)) & ",on:" & IIf(x_TOn(i), "1", "0") & ",c:" & JQ(HexCol(TeacherColor(i))) & "}"
    Next i
    s = s & "],classes:["
    For i = 1 To x_NC
        If i > 1 Then s = s & ","
        s = s & "{c:" & JQ(x_CN(i)) & ",t:" & JQ(x_CT(i)) & ",plan:" & x_CPlan(i) & ",stu:" & JQ(x_CStu(i)) & ",pulse:" & JQ(x_CPulse(i)) & "}"
    Next i
    s = s & "],weeks:["
    wFrom = 1
    If x_NW > MAX_WEEKS Then wFrom = x_NW - MAX_WEEKS + 1
    For w = wFrom To x_NW
        If w > wFrom Then s = s & ","
        s = s & "{k:" & JQ(Format(x_WkS(w), "yyyy-mm-dd")) & ",rows:["
        firstRow = True
        For i = 1 To h_N
            If h_W(i) = x_WkS(w) Then
                If Not firstRow Then s = s & ","
                firstRow = False
                s = s & "[" & JQ(h_T(i)) & "," & h_D(i) & "," & h_P(i) & "," & JQ(h_C(i)) & "," & JQ(h_S(i)) & "," & JQ(h_R(i)) & "," & JQ(h_Src(i)) & "]"
            End If
        Next i
        s = s & "]}"
    Next w
    s = s & "],alerts:["
    n = 0
    For Each it In x_Alerts
        n = n + 1
        If n <= 80 Then
            If n > 1 Then s = s & ","
            s = s & "[" & JQ(CStr(it(0))) & "," & JQ(CStr(it(1))) & "," & JQ(CStr(it(2))) & "," & JQ(CStr(it(3))) & "," & JQ(CStr(it(4))) & "]"
        End If
    Next it
    s = s & "],rooms:["
    n = 0
    For Each it In x_RoomConf
        n = n + 1
        If n > 1 Then s = s & ","
        s = s & "[" & CLng(it(0)) & "," & CLng(it(1)) & "," & JQ(CStr(it(2))) & "," & JQ(CStr(it(3))) & "]"
    Next it
    s = s & "],dbl:["
    n = 0
    For Each it In x_Dbl
        n = n + 1
        If n > 1 Then s = s & ","
        s = s & "[" & JQ(CStr(it(0))) & "," & CLng(it(1)) & "," & CLng(it(2)) & "," & JQ(CStr(it(3))) & "]"
    Next it
    s = s & "],other:" & x_ConfOther & "}"
    BuildJson = s
End Function

Private Sub StepHtml()
    Dim tpl As Variant, html As String, fso As Object, ts As Object
    On Error GoTo EH
    tpl = Application.Run("DashTemplate")
    html = Replace(CStr(tpl), "/*DATA*/", BuildJson())
    Set fso = CreateObject("Scripting.FileSystemObject")
    Set ts = fso.CreateTextFile(x_HtmlPath, True, False)
    ts.Write html
    ts.Close
    Exit Sub
EH:
    x_Errs = x_Errs & "HTML page: " & Err.Description & " (is the module Dashboard_Html imported?)" & vbLf
End Sub


' =====================================================================
'  8. PDF EXPORT OF THE TEACHER PAGES  (buttons on the sheet Teacher_Schedules)
' =====================================================================
Private Function SafeName(ByVal s As String) As String
    Dim i As Long, ch As String, o As String
    For i = 1 To Len(s)
        ch = Mid$(s, i, 1)
        Select Case ch
            Case " ": o = o & "_"
            Case "\", "/", ":", "*", "?", """", "<", ">", "|": o = o & "_"
            Case Else: o = o & ch
        End Select
    Next i
    SafeName = o
End Function

' hides / shows the "details" rows under each teacher's table (so that they are not in the PDF)
Private Sub HideDetails(ws As Object, ByVal n As Long, ByVal hide As Boolean)
    Dim i As Long, a As Long, b As Long
    On Error Resume Next
    For i = 1 To n
        a = CLng(Val(CellX(ws.Cells(4 + i, 33).Value)))
        b = CLng(Val(CellX(ws.Cells(4 + i, 34).Value)))
        If a > 0 And b >= a Then ws.Rows(a & ":" & b).Hidden = hide
    Next i
End Sub

' k = 0 : all teachers (one page each) ; k = n : only block number n
Private Sub ExportTeachersPdf(ByVal k As Long)
    Dim ws As Object, n As Long, last As Long, tag As String, path As String, area As String, nm As String, r1 As Long, r2 As Long
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(SH_TSC)
    On Error GoTo EH
    If ws Is Nothing Then
        MsgBox AR("1588 1594 1617 1604 32 1575 1604 1605 1575 1603 1585 1608 32 1571 1608 1604 1611 1575 32 1604 1610 1615 1606 1588 1574 32 1608 1585 1602 1577 32") & _
        AR("84 101 97 99 104 101 114 95 83 99 104 101 100 117 108 101 115 46"), vbExclamation + vbMsgBoxRtlReading + vbMsgBoxRight
        Exit Sub
    End If
    n = CLng(Val(CellX(ws.Range("AD3").Value)))
    last = CLng(Val(CellX(ws.Range("AD2").Value)))
    tag = Format(ws.Range("AD1").Value, "yyyy-mm-dd")
    If k = 0 Then
        HideDetails ws, n, True
        area = "$A$1:$J$" & last
        path = ThisWorkbook.Path & Application.PathSeparator & "Teachers_Schedules_" & tag & ".pdf"
    Else
        If k < 1 Or k > n Then Exit Sub
        nm = CellX(ws.Cells(4 + k, 30).Value)
        r1 = CLng(Val(CellX(ws.Cells(4 + k, 31).Value)))
        r2 = CLng(Val(CellX(ws.Cells(4 + k, 32).Value)))
        area = "$A$" & r1 & ":$J$" & r2
        path = ThisWorkbook.Path & Application.PathSeparator & "Schedule_" & SafeName(nm) & "_" & tag & ".pdf"
    End If
    ws.PageSetup.PrintArea = area
    ws.ExportAsFixedFormat Type:=0, Filename:=path, Quality:=0, IncludeDocProperties:=True, IgnorePrintAreas:=False, OpenAfterPublish:=False
    ws.PageSetup.PrintArea = "$A$1:$J$" & last
    HideDetails ws, n, False
    MsgBox AR("1578 1605 32 1573 1606 1588 1575 1569 32 1605 1604 1601 32 80 68 70") & ":" & vbLf & path, vbInformation + vbMsgBoxRtlReading + vbMsgBoxRight
    On Error Resume Next
    ThisWorkbook.FollowHyperlink path
    Exit Sub
EH:
    On Error Resume Next
    ws.PageSetup.PrintArea = "$A$1:$J$" & last
    HideDetails ws, n, False
    MsgBox AR("1578 1593 1584 1617 1585 32 1573 1606 1588 1575 1569 32 1605 1604 1601 32 80 68 70") & ": " & Err.Description, vbExclamation + vbMsgBoxRtlReading + vbMsgBoxRight
End Sub

' all teachers in ONE pdf, one page per teacher
Public Sub Export_Teachers_Pdf_All()
    ExportTeachersPdf 0
End Sub

' asks for the teacher's number
Public Sub Export_Teacher_Pdf_Ask()
    Dim ws As Object, n As Long, i As Long, s As String, a As String
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(SH_TSC)
    On Error GoTo 0
    If ws Is Nothing Then
        MsgBox AR("1588 1594 1617 1604 32 1575 1604 1605 1575 1603 1585 1608 32 1571 1608 1604 1611 1575 32 1604 1610 1615 1606 1588 1574 32 1608 1585 1602 1577 32") & _
        AR("84 101 97 99 104 101 114 95 83 99 104 101 100 117 108 101 115 46"), vbExclamation + vbMsgBoxRtlReading + vbMsgBoxRight
        Exit Sub
    End If
    n = CLng(Val(CellX(ws.Range("AD3").Value)))
    For i = 1 To n
        s = s & i & ") " & CellX(ws.Cells(4 + i, 30).Value) & vbLf
    Next i
    a = InputBox(AR("1575 1603 1578 1576 32 1585 1602 1605 32 1575 1604 1605 1583 1585 1587 58") & vbLf & vbLf & s, AR("1578 1589 1583 1610 1585 32 1580 1583 1608 1604 32 1605 1583 1585 1587"))
    If Trim$(a) = "" Then Exit Sub
    If IsNumeric(a) Then ExportTeachersPdf CLng(Val(a))
End Sub

' the small button next to each teacher (its name is btnPdf_<number>)
Public Sub Export_Teacher_Pdf_Button()
    Dim cl As Variant, s As String, k As Long
    On Error Resume Next
    cl = Application.Caller
    On Error GoTo 0
    s = CStr(cl)
    k = CLng(Val(Mid$(s, InStrRev(s, "_") + 1)))
    If k >= 1 Then ExportTeachersPdf k
End Sub


' =====================================================================
'  9. PDF OF THE MAIN SCHEDULE  (button on the sheet Weekly_Schedule): the whole table on ONE page
' =====================================================================
Private Function WeekTag(ByVal t As String) As String
    Dim p As Long, q As Long, s As String, a() As String
    WeekTag = Format(Now, "yyyy-mm-dd")
    p = InStr(1, t, "from", vbTextCompare)
    If p = 0 Then Exit Function
    s = Mid$(t, p + 4)
    q = InStr(1, s, " to", vbTextCompare)
    If q > 0 Then s = Left$(s, q - 1)
    a = Split(Trim$(s), "/")
    If UBound(a) <> 2 Then Exit Function
    If Not (IsNumeric(a(0)) And IsNumeric(a(1)) And IsNumeric(a(2))) Then Exit Function
    WeekTag = Format(DateSerial(CLng(a(2)), CLng(a(0)), CLng(a(1))), "yyyy-mm-dd")
End Function

Public Sub Export_Schedule_Pdf()
    Dim ws As Object, last As Long, path As String, w As Double, h As Double
    Dim oArea As Variant, oOri As Variant, oPap As Variant, oZoom As Variant, oW As Variant, oT As Variant, oC As Variant
    On Error GoTo EH
    Set ws = ThisWorkbook.Worksheets("Weekly_Schedule")
    last = ws.Cells(ws.Rows.Count, 3).End(XL_UP).Row
    If last < 6 Then
        MsgBox AR("1604 1575 32 1610 1608 1580 1583 32 1580 1583 1608 1604 32 1604 1578 1589 1583 1610 1585 1607 46 32 1588 1594 1617 1604 32 1575 1604 1605 1575 1603 1585 1608 32 1571 1608 1604 1611 1575 46"), vbExclamation + vbMsgBoxRtlReading + vbMsgBoxRight
        Exit Sub
    End If
    path = ThisWorkbook.Path & Application.PathSeparator & "Weekly_Schedule_" & WeekTag(CStr(ws.Range("B3").Text)) & ".pdf"
    With ws.PageSetup
        oArea = .PrintArea
        oOri = .Orientation
        oPap = .PaperSize
        oZoom = .Zoom
        oW = .FitToPagesWide
        oT = .FitToPagesTall
        oC = .CenterHorizontally
    End With
    w = ws.Range("B3:G" & last).Width
    h = ws.Range("B3:G" & last).Height
    With ws.PageSetup
        .PrintArea = "$B$3:$G$" & last
        .PaperSize = 8
        If w > h Then
            .Orientation = 2
        Else
            .Orientation = 1
        End If
        .Zoom = False
        .FitToPagesWide = 1
        .FitToPagesTall = 1
        .CenterHorizontally = True
        .PrintComments = -4142
        .LeftMargin = 28
        .RightMargin = 28
        .TopMargin = 28
        .BottomMargin = 28
    End With
    ws.ExportAsFixedFormat Type:=0, Filename:=path, Quality:=0, IncludeDocProperties:=True, IgnorePrintAreas:=False, OpenAfterPublish:=False
    With ws.PageSetup
        .PrintArea = oArea
        .Orientation = oOri
        .PaperSize = oPap
        .Zoom = oZoom
        .FitToPagesWide = oW
        .FitToPagesTall = oT
        .CenterHorizontally = oC
    End With
    MsgBox AR("1578 1605 32 1573 1606 1588 1575 1569 32 1605 1604 1601 32 80 68 70 32 40 1589 1601 1581 1577 32 1608 1575 1581 1583 1577 32 65 51 41") & ":" & vbLf & path, vbInformation + vbMsgBoxRtlReading + vbMsgBoxRight
    On Error Resume Next
    ThisWorkbook.FollowHyperlink path
    Exit Sub
EH:
    MsgBox AR("1578 1593 1584 1617 1585 32 1573 1606 1588 1575 1569 32 1605 1604 1601 32 80 68 70") & ": " & Err.Description, vbExclamation + vbMsgBoxRtlReading + vbMsgBoxRight
End Sub

' puts the button on the schedule sheet (once)
Private Sub StepScheduleButton()
    Dim shp As Object
    On Error Resume Next
    Set shp = x_WsM.Shapes("btnPdfSchedule")
    On Error GoTo 0
    If shp Is Nothing Then AddButton x_WsM, "I1", 190, 28, "btnPdfSchedule", AR("1578 1589 1583 1610 1585 32 1575 1604 1580 1583 1608 1604 32 80 68 70 32 40 1589 1601 1581 1577 32 1608 1575 1581 1583 1577 41"), "Export_Schedule_Pdf", RGB(192, 57, 43)
End Sub
