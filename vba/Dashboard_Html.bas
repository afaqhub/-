Attribute VB_Name = "Dashboard_Html"
Option Explicit

' Generated from vba/src/dashboard.template.html by vba/tools/build.py - do not edit by hand.
' Returns the HTML page; the macro replaces /*DATA*/ with the data of the week.

Public Function DashTemplate() As String
    DashTemplate = T01() & _
        T02() & _
        T03() & _
        T04() & _
        T05() & _
        T06()
End Function

Private Function T01() As String
    Dim s As String
    s = s & "<!DOCTYPE html>" & vbLf
    s = s & "<html lang=""ar"" dir=""rtl"">" & vbLf
    s = s & "<head>" & vbLf
    s = s & "<meta charset=""utf-8"">" & vbLf
    s = s & "<meta name=""viewport"" content=""width=device-width, initial-scale=1"">" & vbLf
    s = s & "<title>&#1604;&#1608;&#1581;&#1577; &#1605;&#1578;&#1575;&#1576;&#1593;&#1577; &#1602;&#1587;&#1605; &#1575;&#1604;&#1583;&#1610;&#1606;</title>" & vbLf
    s = s & "<style>" & vbLf
    s = s & ":root{--bg:#eef2f7;--card:#fff;--ink:#1d2b3a;--mut:#667789;--line:#dde4ec;--acc:#1f4e78;--acc2:#2f80b8;--ok:#1e8e5a;--warn:#c27c0e;--bad:#c0392b;--soft:#f5f8fb;--hd:#9eb6e4;--hd2:#4c68a2;--hdt:#465678}" & vbLf
    s = s & "@media (prefers-color-scheme:dark){:root{--bg:#10161d;--card:#1a232d;--ink:#e6edf4;--mut:#93a4b6;--line:#2b3946;--acc:#5aa4d8;--acc2:#7cc0ee;--ok:#4cc58d;--warn:#e3a53b;--bad:#ee6a5b;--soft:#202c38;--hd:#3b4f7a;--hd2:#2a3a5e;--hdt:#dbe6ff}}" & vbLf
    s = s & "*{box-sizing:border-box}" & vbLf
    s = s & "body{margin:0;background:var(--bg);color:var(--ink);font-family:""Segoe UI"",Tahoma,Arial,sans-serif;font-size:15px;line-height:1.5}" & vbLf
    s = s & "header{background:linear-gradient(135deg,#1f4e78,#2f80b8);color:#fff;padding:16px 20px 0}" & vbLf
    s = s & ".in{max-width:1240px;margin:0 auto}" & vbLf
    s = s & ".top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding-bottom:12px}" & vbLf
    s = s & "header h1{margin:0;font-size:24px}" & vbLf
    s = s & "header .sub{opacity:.9;font-size:13px;margin-top:2px}" & vbLf
    s = s & ".ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" & vbLf
    s = s & ".ctl label{font-size:13px;opacity:.95}" & vbLf
    s = s & "select,button{font:inherit;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)}" & vbLf
    s = s & ".ctl button,.ctl select{border:0}" & vbLf
    s = s & "button{cursor:pointer}" & vbLf
    s = s & ".btn{background:#fff;color:#1f4e78;font-weight:600}" & vbLf
    s = s & ".btn.sec{background:rgba(255,255,255,.18);color:#fff}" & vbLf
    s = s & ".btn.ar{padding:6px 12px;font-weight:700}" & vbLf
    s = s & "nav{display:flex;gap:4px;overflow-x:auto;margin-top:2px}" & vbLf
    s = s & "nav button{background:transparent;color:#dbe9f7;border:0;border-radius:10px 10px 0 0;padding:10px 16px;font-weight:600;white-space:nowrap;position:relative}" & vbLf
    s = s & "nav button:hover{background:rgba(255,255,255,.12)}" & vbLf
    s = s & "nav button.on{background:var(--bg);color:var(--acc)}" & vbLf
    s = s & "nav .bd{display:inline-block;min-width:20px;padding:0 6px;margin-inline-start:6px;border-radius:10px;background:#fff;color:#1f4e78;font-size:12px;text-align:center}" & vbLf
    s = s & "nav button.on .bd{background:var(--acc);color:#fff}" & vbLf
    s = s & "main{max-width:1240px;margin:0 auto;padding:16px 14px 40px}" & vbLf
    s = s & ".panel{display:none}.panel.on{display:block;animation:fi .25s}" & vbLf
    s = s & "@keyframes fi{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" & vbLf
    s = s & ".kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}" & vbLf
    s = s & ".kpi{background:var(--card);border-radius:14px;padding:14px 16px;border-inline-start:5px solid var(--acc);box-shadow:0 1px 3px rgba(0,0,0,.06);cursor:pointer}" & vbLf
    s = s & ".kpi .l{color:var(--mut);font-size:13px}.kpi .v{font-size:32px;font-weight:700;line-height:1.15}.kpi .n{color:var(--mut);font-size:12px;min-height:18px}" & vbLf
    s = s & ".card{background:var(--card);border-radius:14px;padding:16px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,.06)}" & vbLf
    s = s & ".card h2{margin:0 0 12px;font-size:18px;color:var(--acc)}" & vbLf
    s = s & ".card h2 small{font-weight:400;color:var(--mut);font-size:13px;margin-inline-start:8px}" & vbLf
    s = s & ".scroll{overflow-x:auto}" & vbLf
    s = s & "table{border-collapse:collapse;width:100%}" & vbLf
    s = s & "th,td{border:1px solid var(--line);padding:5px 6px;text-align:center;font-size:13px;vertical-align:middle}" & vbLf
    s = s & "th{background:var(--soft);color:var(--mut);font-weight:600}" & vbLf
    s = s & "td.nm{text-align:start;white-space:nowrap;font-weight:600;cursor:pointer;font-size:12px}" & vbLf
    s = s & "td.ls{height:34px;min-width:66px;padding:3px 2px;font-size:10px;line-height:1.25;color:#10202e}" & vbLf
    s = s & "td.ls div{white-space:nowrap}" & vbLf
    s = s & "td.ls div+div{border-top:1px dashed rgba(0,0,0,.35);margin-top:2px;padding-top:2px}" & vbLf
    s = s & "td.ls b{display:block;font-size:10px}" & vbLf
    s = s & "td.ls.on{font-weight:600}" & vbLf
    s = s & "td.ls.bad{background:#e74c3c !important;color:#fff}" & vbLf
    s = s & "/* teacher table in the look of the system export */" & vbLf
    s = s & ".tbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}" & vbLf
    s = s & ".tbar select{border:1px solid var(--line)}" & vbLf
    s = s & ".tbar .grow{flex:1}" & vbLf
    s = s & ".pg{background:var(--card)}" & vbLf
    s = s & ".pg h3{margin:0;text-align:center;font-size:20px;font-weight:700}" & vbLf
    s = s & ".pg .s1{text-align:center;color:var(--mut);margin:2px 0 10px;font-size:13px}" & vbLf
    s = s & ".sys{table-layout:fixed;border:1px solid #fff}" & vbLf
    s = s & ".sys th{background:var(--hd);color:var(--hdt);border:1px solid #fff;font-size:12px;padding:6px 3px}" & vbLf
    s = s & ".sys th.c{background:var(--hd2)}" & vbLf
    s = s & ".sys th.d{width:86px}" & vbLf
    s = s & ".sys td{height:84px;vertical-align:top;border:1px solid #d6dbe4;padding:4px;font-size:12px;line-height:1.35}" & vbLf
    s = s & ".les{border-radius:6px;padding:4px 3px;margin-bottom:3px;color:#202020;font-weight:600}" & vbLf
    s = s & ".les i{display:block;font-style:normal;font-weight:400}" & vbLf
    s = s & ".les.m{background:#ffc7ce !important}" & vbLf
    s = s & ".leg{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin:10px 0 0;font-size:12px;color:var(--mut)}" & vbLf
    s = s & ".leg b{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:middle;margin-inline-end:5px}" & vbLf
    s = s & ".pill{display:inline-block;padding:1px 9px;border-radius:10px;font-size:12px;font-weight:600;color:#fff}" & vbLf
    s = s & ".k-added{background:var(--ok)}.k-removed{background:var(--bad)}.k-moved{background:var(--acc2)}.k-changed{background:var(--warn)}.k-teacher{background:#8e44ad}" & vbLf
    s = s & ".s-High{background:var(--bad)}.s-Medium{background:var(--warn)}.s-Info{background:var(--mut)}" & vbLf
    T01 = s
End Function

Private Function T02() As String
    Dim s As String
    s = s & ".list{display:flex;flex-direction:column;gap:6px}" & vbLf
    s = s & ".item{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;background:var(--soft);padding:8px 10px;border-radius:10px;font-size:14px}" & vbLf
    s = s & ".item .t{font-weight:600}.item .m{color:var(--mut);font-size:13px}" & vbLf
    s = s & ".empty{color:var(--mut);padding:8px 2px}" & vbLf
    s = s & ".bar{height:12px;border-radius:7px;background:var(--line);overflow:hidden;min-width:90px}" & vbLf
    s = s & ".bar i{display:block;height:100%;background:var(--ok)}.bar i.low{background:var(--bad)}.bar i.mid{background:var(--warn)}" & vbLf
    s = s & ".row2{display:grid;grid-template-columns:1fr 1fr;gap:16px}" & vbLf
    s = s & "@media (max-width:860px){.row2{grid-template-columns:1fr}header h1{font-size:20px}}" & vbLf
    s = s & ".hb{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:13px}" & vbLf
    s = s & ".hb .nm2{width:150px;flex:none}.hb .bar{flex:1}.hb .cnt{width:26px;text-align:center;font-weight:700}" & vbLf
    s = s & "svg text{fill:var(--mut);font-size:11px}" & vbLf
    s = s & ".note{color:var(--mut);font-size:12px;margin-top:8px}" & vbLf
    s = s & "#printAll{display:none}" & vbLf
    s = s & "@media print{" & vbLf
    s = s & " :root{--bg:#fff;--card:#fff;--ink:#000;--mut:#555;--line:#d6dbe4;--soft:#f5f8fb;--hd:#9eb6e4;--hd2:#4c68a2;--hdt:#465678}" & vbLf
    s = s & " *{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}" & vbLf
    s = s & " .panel,.panel.on{animation:none !important;opacity:1 !important}" & vbLf
    s = s & " header,nav,.nop,.note{display:none !important}" & vbLf
    s = s & " body{background:#fff;color:#000}" & vbLf
    s = s & " .card,.kpi{box-shadow:none;border:1px solid #ccc;break-inside:avoid}" & vbLf
    s = s & " .panel{display:none !important}" & vbLf
    s = s & " body.pone .panel#p-teacher{display:block !important}" & vbLf
    s = s & " body.pone #p-teacher .card:not(.pg){display:none}" & vbLf
    s = s & " body.pall main>*{display:none !important}" & vbLf
    s = s & " body.pall #printAll{display:block !important}" & vbLf
    s = s & " #printAll .pp{page-break-after:always;padding:6mm}" & vbLf
    s = s & " #printAll .pp:last-child{page-break-after:auto}" & vbLf
    s = s & " .sys td{height:72px}" & vbLf
    s = s & " @page{size:A4 landscape;margin:8mm}" & vbLf
    s = s & "}" & vbLf
    s = s & "</style>" & vbLf
    s = s & "</head>" & vbLf
    s = s & "<body>" & vbLf
    s = s & "<header><div class=""in"">" & vbLf
    s = s & "<div class=""top"">" & vbLf
    s = s & "<div><h1>&#1604;&#1608;&#1581;&#1577; &#1605;&#1578;&#1575;&#1576;&#1593;&#1577; &#1602;&#1587;&#1605; &#1575;&#1604;&#1583;&#1610;&#1606;</h1><div class=""sub"" id=""sub""></div></div>" & vbLf
    s = s & "<div class=""ctl""><button class=""btn sec"" id=""wprev"" title=""&#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593; &#1575;&#1604;&#1587;&#1575;&#1576;&#1602;"">&#9654;</button><label>&#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593; <select id=""wk""></select></label><button class=""btn sec"" id=""wnext"" title=""&#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593; &#1575;&#1604;&#1578;&#1575;&#1604;&#1610;"">&#9664;</button></div>" & vbLf
    s = s & "</div>" & vbLf
    s = s & "<nav id=""nav""></nav>" & vbLf
    s = s & "</div></header>" & vbLf
    s = s & "<main>" & vbLf
    s = s & "<noscript>&#1607;&#1584;&#1607; &#1575;&#1604;&#1589;&#1601;&#1581;&#1577; &#1578;&#1581;&#1578;&#1575;&#1580; &#1578;&#1601;&#1593;&#1610;&#1604; JavaScript.</noscript>" & vbLf
    s = s & "<div id=""err"" class=""card"" style=""display:none;color:var(--bad)""></div>" & vbLf
    s = s & "" & vbLf
    s = s & "<section class=""panel"" id=""p-overview"">" & vbLf
    s = s & "<div class=""kpis"" id=""kpis""></div>" & vbLf
    s = s & "<div class=""card""><h2>&#1575;&#1604;&#1580;&#1583;&#1608;&#1604; &#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593;&#1610; &#1604;&#1604;&#1602;&#1587;&#1605; <small>&#1575;&#1590;&#1594;&#1591; &#1593;&#1604;&#1609; &#1575;&#1587;&#1605; &#1575;&#1604;&#1605;&#1583;&#1585;&#1587; &#1604;&#1593;&#1585;&#1590; &#1580;&#1583;&#1608;&#1604;&#1607;</small></h2><div class=""scroll"" id=""grid""></div></div>" & vbLf
    s = s & "<div class=""card""><h2>&#1581;&#1589;&#1589; &#1603;&#1604; &#1605;&#1583;&#1585;&#1587; &#1601;&#1610; &#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593; &#1575;&#1604;&#1605;&#1582;&#1578;&#1575;&#1585;</h2><div id=""bars""></div></div>" & vbLf
    s = s & "</section>" & vbLf
    s = s & "" & vbLf
    s = s & "<section class=""panel"" id=""p-teacher"">" & vbLf
    s = s & "<div class=""card nop""><div class=""tbar"">" & vbLf
    s = s & "<button id=""tprev"" title=""&#1575;&#1604;&#1605;&#1583;&#1585;&#1587; &#1575;&#1604;&#1587;&#1575;&#1576;&#1602;"">&#9654;</button>" & vbLf
    s = s & "<label>&#1575;&#1604;&#1605;&#1583;&#1585;&#1587; <select id=""tsel""></select></label>" & vbLf
    s = s & "<button id=""tnext"" title=""&#1575;&#1604;&#1605;&#1583;&#1585;&#1587; &#1575;&#1604;&#1578;&#1575;&#1604;&#1610;"">&#9664;</button>" & vbLf
    s = s & "<span class=""grow""></span>" & vbLf
    s = s & "<button class=""btn ar"" style=""background:var(--acc);color:#fff"" id=""pone"">&#1591;&#1576;&#1575;&#1593;&#1577; &#1607;&#1584;&#1575; &#1575;&#1604;&#1605;&#1583;&#1585;&#1587;</button>" & vbLf
    s = s & "<button class=""btn ar"" style=""background:var(--acc2);color:#fff"" id=""pall"">&#1591;&#1576;&#1575;&#1593;&#1577; &#1603;&#1604; &#1575;&#1604;&#1605;&#1583;&#1585;&#1587;&#1610;&#1606; (&#1589;&#1601;&#1581;&#1577; &#1604;&#1603;&#1604; &#1605;&#1583;&#1585;&#1587;)</button>" & vbLf
    s = s & "</div><div class=""note"" style=""margin:0"">&#1605;&#1606; &#1606;&#1575;&#1601;&#1584;&#1577; &#1575;&#1604;&#1591;&#1576;&#1575;&#1593;&#1577; &#1575;&#1582;&#1578;&#1585; &#171;&#1581;&#1601;&#1592; &#1576;&#1589;&#1610;&#1594;&#1577; PDF&#187; &#1604;&#1578;&#1581;&#1589;&#1604; &#1593;&#1604;&#1609; &#1605;&#1604;&#1601; &#1580;&#1575;&#1607;&#1586;.</div></div>" & vbLf
    s = s & "<div class=""card pg"" id=""tpage""></div>" & vbLf
    s = s & "<div class=""card"" id=""tcls""></div>" & vbLf
    s = s & "</section>" & vbLf
    s = s & "" & vbLf
    s = s & "<section class=""panel"" id=""p-changes""><div class=""card""><h2>&#1605;&#1575; &#1575;&#1604;&#1584;&#1610; &#1578;&#1594;&#1610;&#1617;&#1585; &#1593;&#1606; &#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593; &#1575;&#1604;&#1587;&#1575;&#1576;&#1602;&#1567;</h2><div id=""chg""></div></div></section>" & vbLf
    s = s & "<section class=""panel"" id=""p-alerts""><div class=""card""><h2>&#1575;&#1604;&#1578;&#1606;&#1576;&#1610;&#1607;&#1575;&#1578; &#1608;&#1575;&#1604;&#1578;&#1593;&#1575;&#1585;&#1590;&#1575;&#1578;</h2><div id=""alerts""></div></div></section>" & vbLf
    s = s & "<section class=""panel"" id=""p-trend"">" & vbLf
    s = s & "<div class=""card""><h2>&#1593;&#1583;&#1583; &#1575;&#1604;&#1581;&#1589;&#1589; &#1593;&#1576;&#1585; &#1575;&#1604;&#1571;&#1587;&#1575;&#1576;&#1610;&#1593; <small>&#1575;&#1590;&#1594;&#1591; &#1593;&#1604;&#1609; &#1606;&#1602;&#1591;&#1577; &#1604;&#1575;&#1582;&#1578;&#1610;&#1575;&#1585; &#1575;&#1604;&#1571;&#1587;&#1576;&#1608;&#1593;</small></h2><div id=""trend""></div></div>" & vbLf
    s = s & "<div class=""card""><h2>&#1575;&#1604;&#1571;&#1587;&#1575;&#1576;&#1610;&#1593; &#1575;&#1604;&#1605;&#1587;&#1580;&#1617;&#1604;&#1577;</h2><div class=""scroll"" id=""wtab""></div></div>" & vbLf
    s = s & "</section>" & vbLf
    s = s & "<section class=""panel"" id=""p-classes""><div class=""card""><h2>&#1575;&#1604;&#1578;&#1586;&#1575;&#1605; &#1575;&#1604;&#1601;&#1589;&#1608;&#1604; &#1576;&#1575;&#1604;&#1581;&#1589;&#1589; &#1575;&#1604;&#1605;&#1591;&#1604;&#1608;&#1576;&#1577; <small>&#1578;&#1585;&#1575;&#1603;&#1605;&#1610; &#1605;&#1606;&#1584; &#1571;&#1608;&#1604; &#1592;&#1607;&#1608;&#1585; &#1604;&#1604;&#1601;&#1589;&#1604;</small></h2><div class=""scroll"" id=""cls""></div></div></section>" & vbLf
    T02 = s
End Function

Private Function T03() As String
    Dim s As String
    s = s & "" & vbLf
    s = s & "<div id=""printAll""></div>" & vbLf
    s = s & "<div class=""note"">&#1607;&#1584;&#1607; &#1575;&#1604;&#1589;&#1601;&#1581;&#1577; &#1578;&#1615;&#1581;&#1583;&#1614;&#1617;&#1579; &#1578;&#1604;&#1602;&#1575;&#1574;&#1610;&#1611;&#1575; &#1593;&#1606;&#1583; &#1578;&#1588;&#1594;&#1610;&#1604; &#1575;&#1604;&#1605;&#1575;&#1603;&#1585;&#1608;&#1548; &#1608;&#1604;&#1575; &#1578;&#1581;&#1578;&#1575;&#1580; &#1575;&#1578;&#1589;&#1575;&#1604;&#1611;&#1575; &#1576;&#1575;&#1604;&#1573;&#1606;&#1578;&#1585;&#1606;&#1578;.</div>" & vbLf
    s = s & "</main>" & vbLf
    s = s & "<script>" & vbLf
    s = s & "(function(){" & vbLf
    s = s & "'use strict';" & vbLf
    s = s & "var D = /*DATA*/;" & vbLf
    s = s & "var AR_DAY = {Sunday:'\u0627\u0644\u0623\u062d\u062f',Monday:'\u0627\u0644\u0627\u062b\u0646\u064a\u0646',Tuesday:'\u0627\u0644\u062b\u0644\u0627\u062b\u0627\u0621',Wednesday:'\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621',Thursday:'\u0627\u0644\u062e\u0645\u064a\u0633'};" & vbLf
    s = s & "var KIND = {added:'\u0623\u064f\u0636\u064a\u0641\u062a',removed:'\u062d\u064f\u0630\u0641\u062a',moved:'\u0627\u0646\u062a\u0642\u0644\u062a',changed:'\u062a\u063a\u064a\u0651\u0631\u062a',teacher:'\u062a\u063a\u064a\u0651\u0631 \u0627\u0644\u0645\u062f\u0631\u0633'};" & vbLf
    s = s & "var WK = D.weeks || [], TCH = D.teachers || [], CLS = D.classes || [], PAL = D.pal || {};" & vbLf
    s = s & "var PERS = [2,3,4,5], ALLP = [1,2,3,4,5,6,7];" & vbLf
    s = s & "var TABS = [['overview','\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629'],['teacher','\u062c\u062f\u0648\u0644 \u0627\u0644\u0645\u062f\u0631\u0633'],['changes','\u0627\u0644\u062a\u063a\u064a\u064a\u0631\u0627\u062a'],['alerts','\u0627\u0644\u062a\u0646\u0628\u064a\u0647\u0627\u062a \u0648\u0627\u0644\u062a\u0639\u0627\u0631\u0636\u0627\u062a'],['trend','\u0627\u0644\u0627\u062a\u062c\u0627\u0647'],['classes','\u0627\u0644\u0641\u0635\u0648\u0644']];" & vbLf
    s = s & "var wi = Math.max(0, WK.length - 1), tsel = '', tab = 'overview';" & vbLf
    s = s & "" & vbLf
    s = s & "function $(id){return document.getElementById(id);}" & vbLf
    s = s & "function esc(s){return String(s==null?'':s).replace(/[&<>""]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','""':'&quot;'}[c];});}" & vbLf
    s = s & "function B(s){return '<bdi>'+esc(s)+'</bdi>';}" & vbLf
    s = s & "function dayName(i){var d=D.days[i];return AR_DAY[d]||d||('#'+i);}" & vbLf
    s = s & "function wkLabel(k){var p=k.split('-');return +p[2]+'/'+ +p[1];}" & vbLf
    s = s & "function wkFull(k){var p=k.split('-');return p[2]+'/'+p[1]+'/'+p[0];}" & vbLf
    s = s & "function tObj(n){for(var i=0;i<TCH.length;i++){if(TCH[i].n===n)return TCH[i];}return null;}" & vbLf
    s = s & "function tCol(n){var t=tObj(n);return t&&t.c?t.c:'#9bb4cc';}" & vbLf
    s = s & "function activeT(){return TCH.filter(function(t){return t.on;});}" & vbLf
    s = s & "function timeOf(p){return (D.times&&D.times[p-1])||'';}" & vbLf
    s = s & "function slotText(d,p){return dayName(d)+' - \u0627\u0644\u062d\u0635\u0629 '+p;}" & vbLf
    s = s & "function slotHtml(d,p,r){return esc(slotText(d,p))+(r?' ('+B(r)+')':'');}" & vbLf
    s = s & "function rec(r){return {t:r[0],d:r[1],p:r[2],c:r[3],s:r[4],r:r[5],x:r[6]};}" & vbLf
    s = s & "function subjCol(s){s=String(s||'').toUpperCase();return PAL[s]||(s==='RLG'?'#f1c232':(s==='HQ'?'#bdd7ee':'#d9d9d9'));}" & vbLf
    s = s & "function rowsOf(i){return WK[i]?WK[i].rows:[];}" & vbLf
    s = s & "function index(rows){var m={};rows.forEach(function(r){var k=r[0]+'|'+r[1]+'|'+r[2];(m[k]=m[k]||[]).push(rec(r));});return m;}" & vbLf
    s = s & "" & vbLf
    s = s & "/* ---------- compare a week with the week before it (same passes as the Excel macro) ---------- */" & vbLf
    s = s & "function diffWeek(i){" & vbLf
    s = s & "  if(i<=0||!WK[i]||!WK[i-1]) return null;" & vbLf
    s = s & "  var cur=WK[i].rows.map(rec), prv=WK[i-1].rows.map(rec);" & vbLf
    s = s & "  var uc=cur.map(function(){return false;}), up=prv.map(function(){return false;});" & vbLf
    s = s & "  var out=[], a, b, ia, ip;" & vbLf
    s = s & "  function pass(test,make){" & vbLf
    s = s & "    for(ia=0;ia<cur.length;ia++){ if(uc[ia]) continue;" & vbLf
    s = s & "      for(ip=0;ip<prv.length;ip++){ if(up[ip]) continue;" & vbLf
    s = s & "        a=cur[ia]; b=prv[ip];" & vbLf
    s = s & "        if(test(a,b)){ uc[ia]=true; up[ip]=true; if(make) out.push(make(a,b)); break; }" & vbLf
    s = s & "      }" & vbLf
    s = s & "    }" & vbLf
    s = s & "  }" & vbLf
    s = s & "  pass(function(a,b){return a.t===b.t&&a.c===b.c&&a.d===b.d&&a.p===b.p&&a.s===b.s&&a.r===b.r;},null);" & vbLf
    s = s & "  pass(function(a,b){return a.t===b.t&&a.c===b.c&&a.d===b.d&&a.p===b.p;},function(a,b){" & vbLf
    s = s & "    var n=[]; if(a.r!==b.r)n.push('\u0627\u0644\u0642\u0627\u0639\u0629: '+B(b.r)+' \u2190 '+B(a.r)); if(a.s!==b.s)n.push('\u0627\u0644\u0645\u0627\u062f\u0629: '+B(b.s)+' \u2190 '+B(a.s));" & vbLf
    s = s & "    return {k:'changed',t:a.t,c:a.c,f:slotHtml(b.d,b.p,b.r),to:slotHtml(a.d,a.p,a.r),n:n.join(' \u060c ')};});" & vbLf
    s = s & "  pass(function(a,b){return a.t===b.t&&a.c===b.c;},function(a,b){" & vbLf
    s = s & "    return {k:'moved',t:a.t,c:a.c,f:slotHtml(b.d,b.p,b.r),to:slotHtml(a.d,a.p,a.r),n:''};});" & vbLf
    s = s & "  pass(function(a,b){return a.c===b.c&&a.d===b.d&&a.p===b.p;},function(a,b){" & vbLf
    s = s & "    return {k:'teacher',t:a.t,c:a.c,f:slotHtml(b.d,b.p,b.r),to:slotHtml(a.d,a.p,a.r),n:'\u0643\u0627\u0646 \u0639\u0646\u062f: '+B(b.t)};});" & vbLf
    s = s & "  pass(function(a,b){return a.c===b.c;},function(a,b){" & vbLf
    s = s & "    return {k:'teacher',t:a.t,c:a.c,f:slotHtml(b.d,b.p,b.r),to:slotHtml(a.d,a.p,a.r),n:'\u0643\u0627\u0646 \u0639\u0646\u062f: '+B(b.t)};});" & vbLf
    s = s & "  for(ia=0;ia<cur.length;ia++){ if(!uc[ia]){a=cur[ia];out.push({k:'added',t:a.t,c:a.c,f:'',to:slotHtml(a.d,a.p,a.r),n:''});} }" & vbLf
    s = s & "  for(ip=0;ip<prv.length;ip++){ if(!up[ip]){b=prv[ip];out.push({k:'removed',t:b.t,c:b.c,f:slotHtml(b.d,b.p,b.r),to:'',n:''});} }" & vbLf
    s = s & "  return out;" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "/* ---------- panels ---------- */" & vbLf
    s = s & "function renderKpis(){" & vbLf
    s = s & "  var rows=rowsOf(wi), last=(wi===WK.length-1), df=diffWeek(wi);" & vbLf
    s = s & "  var who={}; rows.forEach(function(r){who[r[0]]=1;});" & vbLf
    s = s & "  var hi=0,md=0; if(last){(D.alerts||[]).forEach(function(a){if(a[0]==='High')hi++;else if(a[0]==='Medium')md++;});}" & vbLf
    s = s & "  var nconf=last?((D.rooms||[]).length+(D.dbl||[]).length):null;" & vbLf
    s = s & "  var prevN=wi>0?rowsOf(wi-1).length:null;" & vbLf
    s = s & "  var delta=(prevN==null)?'\u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u0633\u0628\u0648\u0639 \u0633\u0627\u0628\u0642':((rows.length-prevN>=0?'+':'')+(rows.length-prevN)+' \u0639\u0646 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0627\u0644\u0633\u0627\u0628\u0642');" & vbLf
    s = s & "  var kp=[" & vbLf
    T03 = s
End Function

Private Function T04() As String
    Dim s As String
    s = s & "    ['\u0639\u062f\u062f \u0627\u0644\u062d\u0635\u0635',rows.length,delta,'#1f4e78','trend']," & vbLf
    s = s & "    ['\u0627\u0644\u0645\u062f\u0631\u0633\u0648\u0646 \u0627\u0644\u0630\u064a\u0646 \u0644\u0647\u0645 \u062d\u0635\u0635',Object.keys(who).length+' / '+activeT().length,'\u0645\u0646 \u0627\u0644\u0645\u062f\u0631\u0633\u064a\u0646 \u0627\u0644\u0645\u0641\u0639\u0651\u0644\u064a\u0646','#2f80b8','teacher']," & vbLf
    s = s & "    ['\u0627\u0644\u062a\u063a\u064a\u064a\u0631\u0627\u062a \u0639\u0646 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0627\u0644\u0633\u0627\u0628\u0642',df?df.length:'-',df?(df.length?'\u0627\u0636\u063a\u0637 \u0644\u0644\u062a\u0641\u0627\u0635\u064a\u0644':'\u0644\u0627 \u062a\u063a\u064a\u064a\u0631\u0627\u062a'):'','#8e44ad','changes']," & vbLf
    s = s & "    ['\u062a\u0646\u0628\u064a\u0647\u0627\u062a',last?hi+md:'-',last?(hi+' \u0645\u0647\u0645 \u060c '+md+' \u0645\u062a\u0648\u0633\u0637'):'\u062a\u062e\u0635 \u0622\u062e\u0631 \u062a\u0634\u063a\u064a\u0644','#c27c0e','alerts']," & vbLf
    s = s & "    ['\u062a\u0639\u0627\u0631\u0636 (\u0642\u0627\u0639\u0627\u062a/\u0645\u062f\u0631\u0633\u0648\u0646)',nconf==null?'-':nconf,nconf?'\u0627\u0636\u063a\u0637 \u0644\u0644\u062a\u0641\u0627\u0635\u064a\u0644':(nconf===0?'\u0644\u0627 \u062a\u0639\u0627\u0631\u0636\u0627\u062a':''),nconf?'#c0392b':'#1e8e5a','alerts']," & vbLf
    s = s & "    ['\u0623\u0633\u0627\u0628\u064a\u0639 \u0645\u0633\u062c\u0651\u0644\u0629',WK.length,'\u0641\u064a \u0627\u0644\u0633\u062c\u0644 \u0627\u0644\u062a\u0631\u0627\u0643\u0645\u064a','#1e8e5a','trend']" & vbLf
    s = s & "  ];" & vbLf
    s = s & "  $('kpis').innerHTML=kp.map(function(k){return '<div class=""kpi"" data-go=""'+k[4]+'"" style=""border-color:'+k[3]+'""><div class=""l"">'+esc(k[0])+'</div><div class=""v"" style=""color:'+k[3]+'"">'+esc(k[1])+'</div><div class=""n"">'+esc(k[2])+'</div></div>';}).join('');" & vbLf
    s = s & "  Array.prototype.forEach.call($('kpis').querySelectorAll('.kpi'),function(e){e.onclick=function(){go(e.getAttribute('data-go'));};});" & vbLf
    s = s & "  var nb={changes:df?df.length:0,alerts:last?hi+md+(nconf||0):0};" & vbLf
    s = s & "  TABS.forEach(function(t){var b=$('nb-'+t[0]);if(b){var v=nb[t[0]];b.textContent=v||'';b.style.display=v?'':'none';}});" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "function renderGrid(){" & vbLf
    s = s & "  var idx=index(rowsOf(wi)), h='<table><tr><th rowspan=""2"">\u0627\u0644\u0645\u062f\u0631\u0633</th>';" & vbLf
    s = s & "  for(var d=0;d<5;d++){h+='<th colspan=""4"">'+esc(dayName(d))+'</th>';}" & vbLf
    s = s & "  h+='</tr><tr>';" & vbLf
    s = s & "  for(d=0;d<5;d++){PERS.forEach(function(p){h+='<th title=""'+esc(timeOf(p))+'"">'+p+'</th>';});}" & vbLf
    s = s & "  h+='</tr>';" & vbLf
    s = s & "  activeT().forEach(function(t){" & vbLf
    s = s & "    h+='<tr><td class=""nm"" data-t=""'+esc(t.n)+'"" style=""border-inline-start:6px solid '+t.c+'"">'+B(t.n)+'</td>';" & vbLf
    s = s & "    for(var d2=0;d2<5;d2++){PERS.forEach(function(p){" & vbLf
    s = s & "      var L=idx[t.n+'|'+d2+'|'+p];" & vbLf
    s = s & "      if(!L){h+='<td class=""ls""></td>';return;}" & vbLf
    s = s & "      var txt=L.map(function(x){return '<div><b>'+B(x.s||'')+'</b>'+B(x.c)+'<br>'+B(x.r||'')+'</div>';}).join(''), tip=L.map(function(x){return x.c+(x.s&&x.s!=='RLG'?' ['+x.s+']':'')+(x.r?' - '+x.r:'')+' ('+x.x+')';}).join('\n');" & vbLf
    s = s & "      h+='<td class=""ls on'+(L.length>1?' bad':'')+'"" style=""background:'+t.c+'"" title=""'+esc(tip)+'"">'+txt+'</td>';" & vbLf
    s = s & "    });}" & vbLf
    s = s & "    h+='</tr>';" & vbLf
    s = s & "  });" & vbLf
    s = s & "  $('grid').innerHTML=h+'</table>';" & vbLf
    s = s & "  Array.prototype.forEach.call($('grid').querySelectorAll('td.nm'),function(td){td.onclick=function(){tsel=td.getAttribute('data-t');$('tsel').value=tsel;go('teacher');};});" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "/* one teacher, in the look of the system export (periods 1-7, subject / class / room) */" & vbLf
    s = s & "function weekRange(k){" & vbLf
    s = s & "  var p=k.split('-'), a=new Date(+p[0],+p[1]-1,+p[2]), e=new Date(+p[0],+p[1]-1,+p[2]+4);" & vbLf
    s = s & "  function f(x){return (x.getMonth()+1)+'/'+x.getDate()+'/'+x.getFullYear();}" & vbLf
    s = s & "  return 'From '+f(a)+' To '+f(e);" & vbLf
    s = s & "}" & vbLf
    s = s & "function teacherPage(t, wIdx){" & vbLf
    s = s & "  var rows=rowsOf(wIdx), idx=index(rows), to=tObj(t), mine=rows.filter(function(r){return r[0]===t;});" & vbLf
    s = s & "  var h='<h3 dir=""ltr"">'+esc(t)+(to&&to.id?' - '+esc(to.id):'')+'</h3><div class=""s1"" dir=""ltr"">'+esc(D.inst||'')+'</div><div class=""s1"" dir=""ltr"" style=""color:var(--ink);font-size:14px"">'+(WK[wIdx]?esc(weekRange(WK[wIdx].k)):'')+'</div>';" & vbLf
    s = s & "  h+='<div class=""scroll"" dir=""ltr""><table class=""sys""><tr><th class=""c d"" rowspan=""2""></th>';" & vbLf
    s = s & "  ALLP.forEach(function(p){h+='<th>Period '+p+'</th>';});" & vbLf
    s = s & "  h+='</tr><tr>';" & vbLf
    s = s & "  ALLP.forEach(function(p){h+='<th>'+esc(timeOf(p))+'</th>';});" & vbLf
    s = s & "  h+='</tr>';" & vbLf
    s = s & "  for(var d=0;d<5;d++){" & vbLf
    s = s & "    h+='<tr><th class=""d"">'+esc(D.days[d]||'')+'</th>';" & vbLf
    s = s & "    ALLP.forEach(function(p){" & vbLf
    s = s & "      var L=idx[t+'|'+d+'|'+p]||[];" & vbLf
    s = s & "      h+='<td>'+L.map(function(x){return '<div class=""les'+(L.length>1?' m':'')+'"" style=""background:'+subjCol(x.s)+'"">'+esc(x.s||'')+'<i>'+esc(x.c)+'</i><i>'+esc(x.r)+'</i></div>';}).join('')+'</td>';" & vbLf
    s = s & "    });" & vbLf
    s = s & "    h+='</tr>';" & vbLf
    s = s & "  }" & vbLf
    s = s & "  h+='</table></div>';" & vbLf
    s = s & "  h+='<div class=""nop"" style=""margin-top:10px""><div class=""leg""><span>'+(to&&to.room?'\u0627\u0644\u0642\u0627\u0639\u0629: '+B(to.room)+' &nbsp;|&nbsp; ':'')+'\u0639\u062f\u062f \u0627\u0644\u062d\u0635\u0635: '+mine.length+'</span><span><b style=""background:'+subjCol('RLG')+'""></b>RLG</span><span><b style=""background:'+subjCol('HQ')+'""></b>HQ</span><span><b style=""background:#d9d9d9""></b>\u0645\u0627\u062f\u0629 \u0623\u062e\u0631\u0649</span><span><b style=""background:#ffc7ce""></b>\u0623\u064"
    s = s & "3\u062b\u0631 \u0645\u0646 \u062d\u0635\u0629 \u0641\u064a \u0627\u0644\u0648\u0642\u062a \u0646\u0641\u0633\u0647</span></div></div>';" & vbLf
    s = s & "  return h;" & vbLf
    s = s & "}" & vbLf
    s = s & "function renderTeacher(){" & vbLf
    s = s & "  var t=tsel; $('tpage').innerHTML=t?teacherPage(t,wi):'<div class=""empty"">\u0644\u0627 \u064a\u0648\u062c\u062f \u0645\u062f\u0631\u0633.</div>';" & vbLf
    s = s & "  var rows=rowsOf(wi), by={};" & vbLf
    s = s & "  rows.forEach(function(r){if(r[0]===t&&r[2]>=2&&r[2]<=5)by[r[3]]=(by[r[3]]||0)+1;});" & vbLf
    s = s & "  CLS.forEach(function(c){if(c.t===t&&by[c.c]==null)by[c.c]=0;});" & vbLf
    s = s & "  var ks=Object.keys(by).sort(), c2='';" & vbLf
    s = s & "  if(ks.length){" & vbLf
    s = s & "    c2='<h2>\u0641\u0635\u0648\u0644 \u0627\u0644\u0645\u062f\u0631\u0633</h2><table><tr><th>\u0627\u0644\u0641\u0635\u0644</th><th>\u062d\u0635\u0635 \u0647\u0630\u0627 \u0627\u0644\u0623\u0633\u0628\u0648\u0639</th><th>\u0627\u0644\u0645\u0637\u0644\u0648\u0628 \u0623\u0633\u0628\u0648\u0639\u064a\u064b\u0627</th><th>\u0627\u0644\u062d\u0627\u0644\u0629</th></tr>';" & vbLf
    s = s & "    ks.forEach(function(k){var cl=null;CLS.forEach(function(c){if(c.c===k)cl=c;});var pl=cl?cl.plan:null,ok=(pl!=null&&pl===by[k]);" & vbLf
    s = s & "      c2+='<tr><td>'+B(k)+'</td><td>'+by[k]+'</td><td>'+(pl==null?'-':pl)+'</td><td style=""color:'+(ok?'var(--ok)':'var(--warn)')+';font-weight:700"">'+(pl==null?'\u0641\u0635\u0644 \u063a\u064a\u0631 \u0645\u0633\u062c\u0651\u0644':(ok?'\u0645\u0637\u0627\u0628\u0642':'\u0631\u0627\u062c\u0639'))+'</td></tr>';});" & vbLf
    s = s & "    c2+='</table>';" & vbLf
    T04 = s
End Function

Private Function T05() As String
    Dim s As String
    s = s & "  }" & vbLf
    s = s & "  $('tcls').innerHTML=c2; $('tcls').style.display=c2?'':'none';" & vbLf
    s = s & "}" & vbLf
    s = s & "function printOne(){document.body.className='pone';window.print();}" & vbLf
    s = s & "function printAll(){" & vbLf
    s = s & "  var h=''; activeT().forEach(function(t){h+='<div class=""pp pg"">'+teacherPage(t.n,wi)+'</div>';});" & vbLf
    s = s & "  $('printAll').innerHTML=h; document.body.className='pall'; window.print();" & vbLf
    s = s & "}" & vbLf
    s = s & "window.onafterprint=function(){document.body.className='';$('printAll').innerHTML='';};" & vbLf
    s = s & "" & vbLf
    s = s & "function renderChg(){" & vbLf
    s = s & "  var df=diffWeek(wi);" & vbLf
    s = s & "  if(df==null){$('chg').innerHTML='<div class=""empty"">\u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u0633\u0628\u0648\u0639 \u0633\u0627\u0628\u0642 \u0641\u064a \u0627\u0644\u0633\u062c\u0644 \u0644\u0644\u0645\u0642\u0627\u0631\u0646\u0629. \u0633\u062a\u0638\u0647\u0631 \u0627\u0644\u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u0639\u062f \u062a\u0633\u062c\u064a\u0644 \u0623\u0633\u0628\u0648\u0639\u064a\u0646.</div>';return;}" & vbLf
    s = s & "  if(!df.length){$('chg').innerHTML='<div class=""empty"">\u0644\u0627 \u062a\u0648\u062c\u062f \u062a\u063a\u064a\u064a\u0631\u0627\u062a \u0639\u0646 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0627\u0644\u0633\u0627\u0628\u0642 ('+esc(wkFull(WK[wi-1].k))+').</div>';return;}" & vbLf
    s = s & "  var order={moved:0,changed:1,teacher:2,added:3,removed:4};" & vbLf
    s = s & "  df.sort(function(a,b){return order[a.k]-order[b.k]||(a.t<b.t?-1:a.t>b.t?1:0);});" & vbLf
    s = s & "  $('chg').innerHTML='<div class=""note"" style=""margin:0 0 8px"">\u0627\u0644\u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u064a\u0646 '+esc(wkFull(WK[wi].k))+' \u0648 '+esc(wkFull(WK[wi-1].k))+'</div><div class=""list"">'+df.map(function(x){" & vbLf
    s = s & "    return '<div class=""item""><span class=""pill k-'+x.k+'"">'+KIND[x.k]+'</span><span class=""t"">'+B(x.c)+'</span><span>'+B(x.t)+'</span><span class=""m"">'+(x.f?'\u0645\u0646: '+x.f:'')+(x.f&&x.to?' &nbsp;\u2190&nbsp; ':'')+(x.to?'\u0625\u0644\u0649: '+x.to:'')+(x.n?' &nbsp;|&nbsp; '+x.n:'')+'</span></div>';}).join('')+'</div>';" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "function renderAlerts(){" & vbLf
    s = s & "  if(wi!==WK.length-1){$('alerts').innerHTML='<div class=""empty"">\u0627\u0644\u062a\u0646\u0628\u064a\u0647\u0627\u062a \u0648\u0627\u0644\u062a\u0639\u0627\u0631\u0636\u0627\u062a \u062a\u062e\u0635 \u0622\u062e\u0631 \u062a\u0634\u063a\u064a\u0644 \u0641\u0642\u0637. \u0627\u062e\u062a\u0631 \u0622\u062e\u0631 \u0623\u0633\u0628\u0648\u0639 \u0644\u0639\u0631\u0636\u0647\u0627.</div>';return;}" & vbLf
    s = s & "  var h='',al=D.alerts||[],rm=D.rooms||[],db=D.dbl||[];" & vbLf
    s = s & "  if(rm.length){h+='<h3 style=""margin:4px 0 6px;font-size:15px"">\u062a\u0639\u0627\u0631\u0636 \u0627\u0644\u0642\u0627\u0639\u0627\u062a</h3><div class=""list"">'+rm.map(function(x){return '<div class=""item""><span class=""pill s-High"">\u0642\u0627\u0639\u0629</span><span class=""t"">'+B(x[2])+'</span><span>'+esc(slotText(x[0],x[1]))+'</span><span class=""m"">'+B(x[3])+'</span></div>';}).join('')+'</div>';}" & vbLf
    s = s & "  if(db.length){h+='<h3 style=""margin:12px 0 6px;font-size:15px"">\u0645\u062f\u0631\u0633 \u0641\u064a \u0641\u0635\u0644\u064a\u0646 \u0641\u064a \u0648\u0642\u062a \u0648\u0627\u062d\u062f</h3><div class=""list"">'+db.map(function(x){return '<div class=""item""><span class=""pill s-High"">\u0645\u062f\u0631\u0633</span><span class=""t"">'+B(x[0])+'</span><span>'+esc(slotText(x[1],x[2]))+'</span><span class=""m"">'+B(x[3])+'</span></div>';}).join('')+'</div>';}" & vbLf
    s = s & "  if(!rm.length&&!db.length){h+='<div class=""item""><span class=""pill k-added"">&#10003;</span><span>\u0644\u0627 \u062a\u0648\u062c\u062f \u062a\u0639\u0627\u0631\u0636\u0627\u062a \u0641\u064a \u0627\u0644\u0642\u0627\u0639\u0627\u062a \u0623\u0648 \u0641\u064a \u062c\u062f\u0627\u0648\u0644 \u0627\u0644\u0645\u062f\u0631\u0633\u064a\u0646.</span></div>';}" & vbLf
    s = s & "  if(D.other){h+='<div class=""note"">\u0641\u064a \u0627\u0644\u062c\u062f\u0648\u0644 \u0627\u0644\u0639\u0627\u0645 '+D.other+' \u062a\u0639\u0627\u0631\u0636 \u0622\u062e\u0631 \u0641\u064a \u0642\u0627\u0639\u0627\u062a \u0644\u0627 \u062a\u062e\u0635 \u0627\u0644\u0642\u0633\u0645\u060c \u0644\u0645 \u062a\u064f\u0639\u0631\u0636 \u0647\u0646\u0627.</div>';}" & vbLf
    s = s & "  if(al.length){h+='<h3 style=""margin:14px 0 6px;font-size:15px"">\u062a\u0646\u0628\u064a\u0647\u0627\u062a \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f</h3><div class=""list"">'+al.map(function(a){return '<div class=""item""><span class=""pill s-'+esc(a[0])+'"">'+({High:'\u0645\u0647\u0645',Medium:'\u0645\u062a\u0648\u0633\u0637',Info:'\u0645\u0639\u0644\u0648\u0645\u0629'}[a[0]]||esc(a[0]))+'</span><span class=""t"">'+esc(a[1])+'</span><span>'+B(a[2])+'</span><span class=""m"">'+esc(a[3])+(a[4"
    s = s & "]?' \u2014 '+esc(a[4]):'')+'</span></div>';}).join('')+'</div>';}" & vbLf
    s = s & "  $('alerts').innerHTML=h;" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "function renderTrend(){" & vbLf
    s = s & "  var n=WK.length, W=640, H=220, pl=34, pr=14, pt=14, pb=30;" & vbLf
    s = s & "  if(!n){$('trend').innerHTML='<div class=""empty"">\u0644\u0627 \u062a\u0648\u062c\u062f \u0628\u064a\u0627\u0646\u0627\u062a.</div>';return;}" & vbLf
    s = s & "  var mx=1; WK.forEach(function(w){mx=Math.max(mx,w.rows.length);}); mx=Math.ceil(mx*1.15);" & vbLf
    s = s & "  var X=function(i){return n===1?(pl+W-pr)/2:pl+(W-pl-pr)*i/(n-1);}, Y=function(v){return pt+(H-pt-pb)*(1-v/mx);};" & vbLf
    s = s & "  var s='<svg viewBox=""0 0 '+W+' '+H+'"" width=""100%"" role=""img"">';" & vbLf
    s = s & "  for(var g=0;g<=4;g++){var v=Math.round(mx*g/4),y=Y(v);s+='<line x1=""'+pl+'"" x2=""'+(W-pr)+'"" y1=""'+y+'"" y2=""'+y+'"" stroke=""var(--line)""/><text x=""'+(pl-6)+'"" y=""'+(y+4)+'"" text-anchor=""end"">'+v+'</text>';}" & vbLf
    s = s & "  var pts=WK.map(function(w,i){return X(i)+','+Y(w.rows.length);}).join(' ');" & vbLf
    s = s & "  s+='<polyline fill=""none"" stroke=""var(--acc2)"" stroke-width=""3"" points=""'+pts+'""/>';" & vbLf
    s = s & "  WK.forEach(function(w,i){var sel=i===wi;s+='<circle cx=""'+X(i)+'"" cy=""'+Y(w.rows.length)+'"" r=""'+(sel?7:4.5)+'"" fill=""'+(sel?'var(--bad)':'var(--acc)')+'"" style=""cursor:pointer"" data-i=""'+i+'""><title>'+esc(wkFull(w.k))+' : '+w.rows.length+'</title></circle>';" & vbLf
    s = s & "    if(n<=14||i%Math.ceil(n/14)===0||sel)s+='<text x=""'+X(i)+'"" y=""'+(H-10)+'"" text-anchor=""middle"">'+esc(wkLabel(w.k))+'</text>';});" & vbLf
    s = s & "  $('trend').innerHTML=s+'</svg>';" & vbLf
    s = s & "  Array.prototype.forEach.call($('trend').querySelectorAll('circle'),function(c){c.onclick=function(){setWeek(+c.getAttribute('data-i'));};});" & vbLf
    s = s & "  var t='<table><tr><th>\u0627\u0644\u0623\u0633\u0628\u0648\u0639</th><th>\u0639\u062f\u062f \u0627\u0644\u062d\u0635\u0635</th><th>\u0627\u0644\u062a\u063a\u064a\u0651\u0631 \u0639\u0646 \u0627\u0644\u0633\u0627\u0628\u0642</th><th>\u062a\u063a\u064a\u064a\u0631\u0627\u062a \u0645\u0633\u062c\u0651\u0644\u0629</th><th></th></tr>';" & vbLf
    s = s & "  for(var i=WK.length-1;i>=0;i--){var d=i>0?WK[i].rows.length-WK[i-1].rows.length:null, df=diffWeek(i);" & vbLf
    s = s & "    t+='<tr'+(i===wi?' style=""background:var(--soft);font-weight:700""':'')+'><td>'+B(wkFull(WK[i].k))+'</td><td>'+WK[i].rows.length+'</td><td>'+(d==null?'-':(d>0?'+':'')+d)+'</td><td>'+(df?df.length:'-')+'</td><td><button data-i=""'+i+'"">\u0627\u0639\u0631\u0636</button></td></tr>';}" & vbLf
    s = s & "  $('wtab').innerHTML=t+'</table>';" & vbLf
    s = s & "  Array.prototype.forEach.call($('wtab').querySelectorAll('button'),function(b){b.onclick=function(){setWeek(+b.getAttribute('data-i'));};});" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "function renderBars(){" & vbLf
    s = s & "  var cnt={}; rowsOf(wi).forEach(function(r){cnt[r[0]]=(cnt[r[0]]||0)+1;});" & vbLf
    s = s & "  var ts=activeT(), mx=1; ts.forEach(function(t){mx=Math.max(mx,cnt[t.n]||0);});" & vbLf
    s = s & "  $('bars').innerHTML=ts.map(function(t){var v=cnt[t.n]||0;return '<div class=""hb""><span class=""nm2"">'+B(t.n)+'</span><div class=""bar""><i style=""width:'+(100*v/mx)+'%;background:'+t.c+'""></i></div><span class=""cnt"">'+v+'</span></div>';}).join('')||'<div class=""empty"">\u0644\u0627 \u062a\u0648\u062c\u062f \u0628\u064a\u0627\u0646\u0627\u062a.</div>';" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "function renderCls(){" & vbLf
    s = s & "  var first={}, tot={}, cur={}, i;" & vbLf
    s = s & "  for(i=0;i<=wi;i++){ rowsOf(i).forEach(function(r){var c=r[3]; if(first[c]==null)first[c]=i; tot[c]=(tot[c]||0)+1; if(i===wi&&r[2]>=2&&r[2]<=5)cur[c]=(cur[c]||0)+1;}); }" & vbLf
    s = s & "  var list=CLS.map(function(c){" & vbLf
    s = s & "    var f=first[c.c], exp=(f==null||!c.plan)?0:c.plan*(wi-f+1), pct=exp?Math.round(100*(tot[c.c]||0)/exp):null;" & vbLf
    s = s & "    return {c:c.c,t:c.t,plan:c.plan,now:cur[c.c]||0,pct:pct,stu:c.stu,pulse:c.pulse};" & vbLf
    s = s & "  });" & vbLf
    s = s & "  list.sort(function(a,b){var x=a.pct==null?999:a.pct,y=b.pct==null?999:b.pct;return x-y||(a.c<b.c?-1:1);});" & vbLf
    s = s & "  var h='<table><tr><th>\u0627\u0644\u0641\u0635\u0644</th><th>\u0627\u0644\u0645\u062f\u0631\u0633</th><th>\u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629</th><th>\u0647\u0630\u0627 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 / \u0627\u0644\u0645\u0637\u0644\u0648\u0628</th><th>\u0627\u0644\u0627\u0644\u062a\u0632\u0627\u0645 \u0627\u0644\u062a\u0631\u0627\u0643\u0645\u064a</th></tr>';" & vbLf
    s = s & "  list.forEach(function(x){" & vbLf
    s = s & "    var cls=x.pct==null?'':(x.pct<70?'low':(x.pct<95?'mid':''));" & vbLf
    s = s & "    h+='<tr><td>'+B(x.c)+'</td><td>'+B(x.t)+'</td><td>'+esc(x.pulse||'')+'</td><td style=""font-weight:700;color:'+(x.now===x.plan?'var(--ok)':'var(--warn)')+'"">'+x.now+' / '+(x.plan||'-')+'</td><td>'+(x.pct==null?'<span class=""empty"">\u0644\u0645 \u064a\u0638\u0647\u0631 \u0628\u0639\u062f</span>':'<div style=""display:flex;gap:8px;align-items:center""><div class=""bar"" style=""flex:1""><i class=""'+cls+'"" style=""width:'+Math.min(100,x.pct)+'%""></i></div><b>'+x.pct+'%</b></div>')+'</td></tr>';" & vbLf
    s = s & "  });" & vbLf
    T05 = s
End Function

Private Function T06() As String
    Dim s As String
    s = s & "  $('cls').innerHTML=h+'</table>';" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "/* ---------- navigation ---------- */" & vbLf
    s = s & "function go(t){" & vbLf
    s = s & "  tab=t; TABS.forEach(function(x){" & vbLf
    s = s & "    $('p-'+x[0]).className='panel'+(x[0]===t?' on':'');" & vbLf
    s = s & "    var b=$('tb-'+x[0]); if(b) b.className=(x[0]===t?'on':'');" & vbLf
    s = s & "  });" & vbLf
    s = s & "  try{history.replaceState(null,'','#'+t);}catch(e){}" & vbLf
    s = s & "  window.scrollTo(0,0);" & vbLf
    s = s & "}" & vbLf
    s = s & "function setWeek(i){wi=Math.max(0,Math.min(WK.length-1,i));$('wk').value=wi;renderAll();}" & vbLf
    s = s & "function renderAll(){" & vbLf
    s = s & "  var steps=[renderKpis,renderGrid,renderTeacher,renderChg,renderAlerts,renderTrend,renderBars,renderCls], e=[];" & vbLf
    s = s & "  steps.forEach(function(f){try{f();}catch(x){e.push(f.name+': '+x.message);}});" & vbLf
    s = s & "  var box=$('err'); if(e.length){box.style.display='block';box.textContent='\u062d\u062f\u062b \u062e\u0637\u0623 \u0641\u064a \u0639\u0631\u0636 \u0628\u0639\u0636 \u0627\u0644\u0623\u0642\u0633\u0627\u0645: '+e.join(' | ');} else {box.style.display='none';}" & vbLf
    s = s & "}" & vbLf
    s = s & "function moveTeacher(k){" & vbLf
    s = s & "  var ts=activeT(); if(!ts.length) return;" & vbLf
    s = s & "  var i=0; ts.forEach(function(t,j){if(t.n===tsel)i=j;});" & vbLf
    s = s & "  tsel=ts[(i+k+ts.length)%ts.length].n; $('tsel').value=tsel; renderTeacher();" & vbLf
    s = s & "}" & vbLf
    s = s & "" & vbLf
    s = s & "function init(){" & vbLf
    s = s & "  $('sub').innerHTML='\u0622\u062e\u0631 \u062a\u062d\u062f\u064a\u062b: '+B(D.gen)+' &nbsp;|&nbsp; '+B(D.curText||'');" & vbLf
    s = s & "  $('nav').innerHTML=TABS.map(function(t){return '<button id=""tb-'+t[0]+'"" data-t=""'+t[0]+'"">'+esc(t[1])+(t[0]==='changes'||t[0]==='alerts'?'<span class=""bd"" id=""nb-'+t[0]+'"" style=""display:none""></span>':'')+'</button>';}).join('');" & vbLf
    s = s & "  Array.prototype.forEach.call($('nav').querySelectorAll('button'),function(b){b.onclick=function(){go(b.getAttribute('data-t'));};});" & vbLf
    s = s & "  var sel=$('wk'); sel.innerHTML=WK.map(function(w,i){return '<option value=""'+i+'"">'+esc(wkFull(w.k))+'</option>';}).join(''); sel.value=wi;" & vbLf
    s = s & "  sel.onchange=function(){setWeek(+sel.value);};" & vbLf
    s = s & "  $('wprev').onclick=function(){setWeek(wi-1);}; $('wnext').onclick=function(){setWeek(wi+1);};" & vbLf
    s = s & "  var ts=activeT(); $('tsel').innerHTML=ts.map(function(t){return '<option>'+esc(t.n)+'</option>';}).join('');" & vbLf
    s = s & "  tsel=ts.length?ts[0].n:''; $('tsel').value=tsel; $('tsel').onchange=function(){tsel=$('tsel').value;renderTeacher();};" & vbLf
    s = s & "  $('tprev').onclick=function(){moveTeacher(-1);}; $('tnext').onclick=function(){moveTeacher(1);};" & vbLf
    s = s & "  $('pone').onclick=printOne; $('pall').onclick=printAll;" & vbLf
    s = s & "  renderAll();" & vbLf
    s = s & "  var h=(location.hash||'').replace('#',''); go(TABS.some(function(t){return t[0]===h;})?h:'overview');" & vbLf
    s = s & "}" & vbLf
    s = s & "try{init();}catch(x){var b=$('err');b.style.display='block';b.textContent='\u062a\u0639\u0630\u0651\u0631 \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0635\u0641\u062d\u0629: '+x.message;}" & vbLf
    s = s & "})();" & vbLf
    s = s & "</script>" & vbLf
    s = s & "</body>" & vbLf
    s = s & "</html>" & vbLf
    s = s & "" & vbLf
    T06 = s
End Function
