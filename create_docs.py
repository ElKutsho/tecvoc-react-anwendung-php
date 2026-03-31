# -*- coding: utf-8 -*-
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, HRFlowable
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register a TrueType font that supports umlauts
import os, sys

# Try to register Arial (available on Windows) for proper umlaut support
font_registered = False
for font_path in [
    "C:/Windows/Fonts/arial.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "C:/Windows/Fonts/ariali.ttf",
]:
    if os.path.exists(font_path):
        font_registered = True
        break

if font_registered:
    pdfmetrics.registerFont(TTFont("ArialMT", "C:/Windows/Fonts/arial.ttf"))
    pdfmetrics.registerFont(TTFont("ArialMT-Bold", "C:/Windows/Fonts/arialbd.ttf"))
    pdfmetrics.registerFont(TTFont("ArialMT-Italic", "C:/Windows/Fonts/ariali.ttf"))
    pdfmetrics.registerFont(TTFont("ArialMT-BoldItalic", "C:/Windows/Fonts/arialbi.ttf"))
    pdfmetrics.registerFontFamily(
        "ArialMT",
        normal="ArialMT",
        bold="ArialMT-Bold",
        italic="ArialMT-Italic",
        boldItalic="ArialMT-BoldItalic",
    )
    FONT = "ArialMT"
    FONT_BOLD = "ArialMT-Bold"
    FONT_ITALIC = "ArialMT-Italic"
else:
    FONT = "Helvetica"
    FONT_BOLD = "Helvetica-Bold"
    FONT_ITALIC = "Helvetica-Oblique"

# ============================================================
# COLORS - BLUE THEME
# ============================================================
ACCENT = HexColor("#2563eb")        # Blue accent
ACCENT_DARK = HexColor("#1d4ed8")   # Darker blue
DARK_BG = HexColor("#1e293b")       # Slate dark
DARK_CARD = HexColor("#334155")     # Slate card
TEXT_DARK = HexColor("#1e293b")
TEXT_GRAY = HexColor("#64748b")
TEXT_LIGHT = HexColor("#94a3b8")
WHITE = HexColor("#FFFFFF")
GREEN = HexColor("#16a34a")
RED = HexColor("#dc2626")
LIGHT_BLUE_BG = HexColor("#eff6ff")
LIGHT_RED_BG = HexColor("#fef2f2")

# ============================================================
# STYLES
# ============================================================
style_title = ParagraphStyle(
    "Title", fontSize=32, leading=40, textColor=ACCENT,
    fontName=FONT_BOLD, alignment=TA_CENTER, spaceAfter=6
)
style_subtitle = ParagraphStyle(
    "Subtitle", fontSize=13, leading=18, textColor=TEXT_GRAY,
    fontName=FONT, alignment=TA_CENTER, spaceAfter=30
)
style_h1 = ParagraphStyle(
    "H1", fontSize=20, leading=26, textColor=ACCENT,
    fontName=FONT_BOLD, spaceBefore=20, spaceAfter=10
)
style_h2 = ParagraphStyle(
    "H2", fontSize=14, leading=20, textColor=TEXT_DARK,
    fontName=FONT_BOLD, spaceBefore=14, spaceAfter=6
)
style_body = ParagraphStyle(
    "Body", fontSize=11, leading=16, textColor=TEXT_DARK,
    fontName=FONT, spaceAfter=6
)
style_step = ParagraphStyle(
    "Step", fontSize=11, leading=16, textColor=TEXT_DARK,
    fontName=FONT, leftIndent=28, spaceAfter=4
)

def th_style():
    return ParagraphStyle("th", fontSize=10, textColor=WHITE, fontName=FONT_BOLD)

def colored_box(text, bg_color, text_color):
    style = ParagraphStyle("box", fontSize=10, leading=15,
                           textColor=HexColor(text_color), fontName=FONT)
    data = [[Paragraph(text, style)]]
    t = Table(data, colWidths=[16*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), HexColor(bg_color)),
        ("ROUNDEDCORNERS", [6, 6, 6, 6]),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ("LEFTPADDING", (0, 0), (-1, -1), 14),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
    ]))
    return t

def tip_box(text):
    return colored_box(f"<b>TIPP:</b> {text}", "#eff6ff", "#1e40af")

def warn_box(text):
    return colored_box(f"<b>WICHTIG:</b> {text}", "#fef2f2", "#991b1b")

def divider():
    return HRFlowable(width="100%", thickness=1, color=HexColor("#cbd5e1"),
                      spaceBefore=8, spaceAfter=10)

def step_list(steps):
    """Render numbered steps."""
    elements = []
    ac = ACCENT.hexval()
    for num, text in steps:
        elements.append(Paragraph(
            f'<font color="{ac}"><b>{num}</b></font>  {text}', style_step
        ))
    return elements

def std_table_style(header_bg=None):
    bg = header_bg or ACCENT
    return TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), bg),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("BACKGROUND", (0, 1), (-1, -1), HexColor("#f8fafc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [HexColor("#f8fafc"), WHITE]),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#e2e8f0")),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROUNDEDCORNERS", [6, 6, 6, 6]),
    ])


def build_pdf():
    doc = SimpleDocTemplate(
        "TecVoc_Benutzerhandbuch.pdf",
        pagesize=A4,
        topMargin=2*cm, bottomMargin=2*cm,
        leftMargin=2.5*cm, rightMargin=2.5*cm,
        title="TecVoc Benutzerhandbuch",
        author="TecVoc Team"
    )

    story = []

    # ===================== TITELSEITE =====================
    story.append(Spacer(1, 4*cm))
    story.append(Paragraph("TECVOC", style_title))
    story.append(Paragraph("BENUTZERHANDBUCH", ParagraphStyle(
        "CoverSub", fontSize=18, leading=24, textColor=TEXT_DARK,
        fontName=FONT_BOLD, alignment=TA_CENTER, spaceAfter=10
    )))
    story.append(Spacer(1, 1*cm))
    story.append(Paragraph(
        "Die einfache Anleitung zum Lernen von Fachbegriffen<br/>"
        "in Deutsch, Englisch und Italienisch",
        style_subtitle
    ))
    story.append(Spacer(1, 2*cm))

    # Rollenübersicht
    role_data = [
        [Paragraph("<b>ROLLE</b>", th_style()),
         Paragraph("<b>ZUGANG</b>", th_style())],
        [Paragraph("Schüler", ParagraphStyle("rb", fontSize=10, textColor=WHITE, fontName=FONT)),
         Paragraph("Lernmodus, Quiz, Schreibkontrolle", ParagraphStyle("rb", fontSize=10, textColor=WHITE, fontName=FONT))],
        [Paragraph("Lehrer", ParagraphStyle("rb", fontSize=10, textColor=WHITE, fontName=FONT)),
         Paragraph("Alles oben + Wort- &amp; Benutzerverwaltung", ParagraphStyle("rb", fontSize=10, textColor=WHITE, fontName=FONT))],
        [Paragraph("Admin", ParagraphStyle("rb", fontSize=10, textColor=WHITE, fontName=FONT)),
         Paragraph("Alles oben + Fachbereichsverwaltung", ParagraphStyle("rb", fontSize=10, textColor=WHITE, fontName=FONT))],
    ]
    role_table = Table(role_data, colWidths=[4*cm, 10*cm])
    role_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
        ("BACKGROUND", (0, 1), (-1, -1), DARK_CARD),
        ("TEXTCOLOR", (0, 0), (-1, -1), WHITE),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [DARK_CARD, DARK_BG]),
        ("ROUNDEDCORNERS", [8, 8, 8, 8]),
    ]))
    story.append(role_table)
    story.append(PageBreak())

    # ===================== INHALTSVERZEICHNIS =====================
    story.append(Paragraph("INHALTSVERZEICHNIS", style_h1))
    story.append(Spacer(1, 0.5*cm))
    toc_items = [
        ("1.", "ANMELDEN (LOGIN)"),
        ("2.", "SPRACHE WÄHLEN"),
        ("3.", "STARTSEITE (DASHBOARD)"),
        ("4.", "LERNMODUS \u2013 VOKABELN DURCHBLÄTTERN"),
        ("5.", "QUIZ MODUS \u2013 WISSEN TESTEN"),
        ("6.", "SCHREIBKONTROLLE \u2013 ÜBERSETZUNGEN TIPPEN"),
        ("7.", "WORTVERWALTUNG (LEHRER/ADMIN)"),
        ("8.", "BENUTZERVERWALTUNG (LEHRER/ADMIN)"),
        ("9.", "FACHBEREICHE VERWALTEN (NUR ADMIN)"),
        ("10.", "NAVIGATION &amp; SPRACHEINSTELLUNG"),
    ]
    for num, title in toc_items:
        story.append(Paragraph(
            f'<font color="{ACCENT.hexval()}">{num}</font>  {title}',
            ParagraphStyle("toc", fontSize=12, leading=22, textColor=TEXT_DARK,
                          fontName=FONT, leftIndent=10)
        ))
    story.append(PageBreak())

    # ===================== 1. ANMELDEN =====================
    story.append(Paragraph("1. ANMELDEN (LOGIN)", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Wenn du die App öffnest, siehst du die Login-Seite mit dem TecVoc-Logo.",
        style_body
    ))
    story.append(Spacer(1, 4))
    story.append(Paragraph("SO MELDEST DU DICH AN:", style_h2))
    story.extend(step_list([
        ("1.", "Gib deinen <b>Benutzernamen</b> in das obere Feld ein."),
        ("2.", "Gib dein <b>Passwort</b> in das untere Feld ein."),
        ("3.", "Klicke auf den blauen <b>Login</b>-Button."),
    ]))
    story.append(Spacer(1, 8))
    story.append(warn_box(
        "Falls die Anmeldung fehlschlägt, erscheint eine rote Fehlermeldung. "
        "Prüfe dann Benutzername und Passwort auf Tippfehler."
    ))
    story.append(Spacer(1, 8))
    story.append(tip_box(
        "Dein Benutzername und Passwort werden dir von deinem Lehrer oder Admin mitgeteilt."
    ))

    # ===================== 2. SPRACHE WÄHLEN =====================
    story.append(Spacer(1, 12))
    story.append(Paragraph("2. SPRACHE WÄHLEN", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Nach dem Login erscheint die Sprachauswahl. Hier wählst du die Sprache, "
        "in der die App angezeigt werden soll.",
        style_body
    ))
    story.append(Spacer(1, 4))
    lang_data = [
        [Paragraph("<b>FLAGGE</b>", th_style()),
         Paragraph("<b>SPRACHE</b>", th_style()),
         Paragraph("<b>BEDEUTUNG</b>", th_style())],
        ["DE", "Deutsch", "App-Oberfläche auf Deutsch"],
        ["EN", "English", "App-Oberfläche auf Englisch"],
        ["IT", "Italiano", "App-Oberfläche auf Italienisch"],
    ]
    lang_table = Table(lang_data, colWidths=[3*cm, 4*cm, 7*cm])
    lang_table.setStyle(std_table_style())
    story.append(lang_table)
    story.append(Spacer(1, 8))
    story.append(Paragraph(
        "Klicke einfach auf die gewünschte Sprache. Du wirst dann zur Startseite weitergeleitet.",
        style_body
    ))
    story.append(tip_box(
        "Du kannst die Sprache später jederzeit in der oberen Navigationsleiste ändern."
    ))
    story.append(PageBreak())

    # ===================== 3. STARTSEITE =====================
    story.append(Paragraph("3. STARTSEITE (DASHBOARD)", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Die Startseite zeigt dir alle verfügbaren Bereiche als große Karten. "
        "Klicke einfach auf eine Karte, um den gewünschten Bereich zu öffnen.",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.append(Paragraph("FÜR ALLE BENUTZER:", style_h2))

    cards_data = [
        [Paragraph("<b>KARTE</b>", th_style()),
         Paragraph("<b>WAS MACHT SIE?</b>", th_style())],
        [Paragraph("<b>Lernmodus</b>", style_body),
         Paragraph("Fachbegriffe in einer Tabelle durchblättern und lernen", style_body)],
        [Paragraph("<b>Quiz Modus</b>", style_body),
         Paragraph("Dein Wissen mit Karteikarten testen (Richtig/Falsch)", style_body)],
        [Paragraph("<b>Schreibkontrolle</b>", style_body),
         Paragraph("Übersetzungen selbst eintippen und prüfen lassen", style_body)],
    ]
    cards_table = Table(cards_data, colWidths=[5*cm, 11*cm])
    cards_table.setStyle(std_table_style())
    story.append(cards_table)

    story.append(Spacer(1, 10))
    story.append(Paragraph("ZUSÄTZLICH FÜR LEHRER UND ADMINS:", style_h2))
    admin_data = [
        [Paragraph("<b>KARTE</b>", th_style()),
         Paragraph("<b>WAS MACHT SIE?</b>", th_style())],
        [Paragraph("<b>Wortverwaltung</b>", style_body),
         Paragraph("Neue Fachbegriffe erstellen, bearbeiten und löschen", style_body)],
        [Paragraph("<b>Benutzerverwaltung</b>", style_body),
         Paragraph("Neue Benutzer (Schüler/Lehrer) anlegen und verwalten", style_body)],
        [Paragraph("<b>Fachbereiche</b> (nur Admin)", style_body),
         Paragraph("Kategorien/Fachbereiche erstellen und verwalten", style_body)],
    ]
    admin_table = Table(admin_data, colWidths=[5*cm, 11*cm])
    admin_table.setStyle(std_table_style(DARK_BG))
    story.append(admin_table)
    story.append(PageBreak())

    # ===================== 4. LERNMODUS =====================
    story.append(Paragraph("4. LERNMODUS", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Im Lernmodus siehst du alle Fachbegriffe in einer übersichtlichen Tabelle. "
        "Perfekt zum Durchblättern und Lernen!",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.append(Paragraph("SO FUNKTIONIERT ES:", style_h2))
    story.extend(step_list([
        ("1.", "Klicke auf der Startseite auf <b>Lernmodus</b>."),
        ("2.", "Du siehst eine Tabelle mit allen Wörtern in verschiedenen Sprachen."),
        ("3.", "Nutze die <b>Filter</b> oben, um nach Kategorie, Typ oder Niveau zu filtern."),
        ("4.", "Mit den <b>Sprach-Buttons</b> kannst du einzelne Sprachen ein-/ausblenden."),
    ]))
    story.append(Spacer(1, 8))
    story.append(Paragraph("FILTER ERKLÄRT:", style_h2))
    filter_data = [
        [Paragraph("<b>FILTER</b>", th_style()),
         Paragraph("<b>WAS ER MACHT</b>", th_style())],
        ["Kategorie", "Filtert nach Fachbereich (z.B. Informatik, Mechanik)"],
        ["Typ", "Filtert nach Wortart (z.B. Substantiv, Verb)"],
        ["Niveau", "Filtert nach Schwierigkeitsgrad"],
    ]
    filter_table = Table(filter_data, colWidths=[4*cm, 12*cm])
    filter_table.setStyle(std_table_style())
    story.append(filter_table)
    story.append(Spacer(1, 8))
    story.append(tip_box(
        "Klicke auf eine Spaltenüberschrift, um die Tabelle nach dieser Spalte zu sortieren."
    ))

    # ===================== 5. QUIZ MODUS =====================
    story.append(Spacer(1, 12))
    story.append(Paragraph("5. QUIZ MODUS", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Im Quiz-Modus lernst du mit Karteikarten. Du siehst ein Wort und musst "
        "entscheiden, ob du die Übersetzung wusstest.",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.append(Paragraph("SCHRITT FÜR SCHRITT:", style_h2))
    story.extend(step_list([
        ("1.", "Wähle die <b>Antwortsprache</b> (in welche Sprache übersetzt werden soll)."),
        ("2.", "Setze optional Filter für Kategorie, Typ und Niveau."),
        ("3.", "Wähle die Reihenfolge: <b>Der Reihe nach</b> oder <b>Zufällig</b>."),
        ("4.", "Klicke auf <b>Quiz starten</b>."),
        ("5.", "Du siehst eine Karteikarte mit dem Wort. <b>Klicke darauf</b>, um sie umzudrehen."),
        ("6.", "Auf der Rückseite siehst du die Übersetzung und Beschreibung."),
        ("7.", f'Klicke auf <font color="{GREEN.hexval()}"><b>Richtig</b></font> wenn du es wusstest, '
              f'oder <font color="{RED.hexval()}"><b>Falsch</b></font> wenn nicht.'),
        ("8.", "Am Ende siehst du dein Ergebnis in Prozent."),
    ]))
    story.append(Spacer(1, 8))
    story.append(tip_box(
        'Klicke auf "Nochmal versuchen" um das Quiz mit denselben Einstellungen zu wiederholen.'
    ))
    story.append(PageBreak())

    # ===================== 6. SCHREIBKONTROLLE =====================
    story.append(Paragraph("6. SCHREIBKONTROLLE", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Bei der Schreibkontrolle musst du die Übersetzung selbst eintippen. "
        "Das ist die beste Methode, um Fachbegriffe wirklich zu verinnerlichen!",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.append(Paragraph("SO FUNKTIONIERT ES:", style_h2))
    story.extend(step_list([
        ("1.", "Wähle eine oder mehrere <b>Zielsprachen</b> (in welche Sprachen du übersetzen möchtest)."),
        ("2.", "Setze optional Filter und wähle die Reihenfolge."),
        ("3.", "Klicke auf <b>Schreibkontrolle starten</b>."),
        ("4.", "Du siehst ein Wort und musst die Übersetzung in das Textfeld eintippen."),
        ("5.", "Klicke auf <b>Prüfen</b> oder drücke <b>Enter</b>."),
        ("6.", f'Richtige Antworten werden <font color="{GREEN.hexval()}"><b>grün</b></font>, '
              f'falsche <font color="{RED.hexval()}"><b>rot</b></font> markiert.'),
        ("7.", "Bei falschen Antworten wird dir die richtige Lösung angezeigt."),
        ("8.", "Klicke auf <b>Nächstes Wort</b> oder drücke <b>Enter</b>."),
    ]))
    story.append(Spacer(1, 8))
    story.append(tip_box(
        "Du kannst mehrere Zielsprachen gleichzeitig wählen, um z.B. gleichzeitig "
        "auf Englisch und Italienisch zu übersetzen."
    ))

    # ===================== 7. WORTVERWALTUNG =====================
    story.append(Spacer(1, 12))
    story.append(Paragraph("7. WORTVERWALTUNG", style_h1))
    story.append(Paragraph(
        f'<font color="{TEXT_LIGHT.hexval()}" size="9">(Nur für Lehrer und Admins)</font>',
        ParagraphStyle("sub", fontSize=9, textColor=TEXT_LIGHT, fontName=FONT, spaceAfter=4)
    ))
    story.append(divider())
    story.append(Paragraph(
        "Hier kannst du Fachbegriffe erstellen, bearbeiten und löschen.",
        style_body
    ))
    story.append(Spacer(1, 6))

    story.append(Paragraph("NEUES WORT ERSTELLEN:", style_h2))
    story.extend(step_list([
        ("1.", 'Klicke auf <b>+ Neues Wort erstellen</b>.'),
        ("2.", "Fülle alle Felder aus: Wort in <b>3 Sprachen</b> (DE, EN, IT)."),
        ("3.", "Fülle die <b>Beschreibung</b> in allen 3 Sprachen aus."),
        ("4.", "Wähle <b>Kategorie</b>, <b>Typ</b> und <b>Niveau</b>."),
        ("5.", "Optional: Lade ein <b>Bild</b> hoch und schneide es zu."),
        ("6.", 'Klicke auf <b>Speichern</b>.'),
    ]))

    story.append(Spacer(1, 8))
    story.append(Paragraph("WORT BEARBEITEN ODER LÖSCHEN:", style_h2))
    story.append(Paragraph(
        "In der Tabelle findest du bei jedem Wort rechts die Buttons <b>Bearbeiten</b> und <b>Löschen</b>.",
        style_body
    ))
    story.append(Paragraph(
        "Du kannst auch mehrere Wörter gleichzeitig löschen: Hake die Checkboxen links an und "
        "klicke oben auf den roten <b>Löschen</b>-Button.",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.append(warn_box(
        "Alle Felder (Wörter, Beschreibungen, Kategorie, Typ, Niveau) müssen "
        "ausgefüllt werden. Sonst erscheint eine Fehlermeldung."
    ))
    story.append(PageBreak())

    # ===================== 8. BENUTZERVERWALTUNG =====================
    story.append(Paragraph("8. BENUTZERVERWALTUNG", style_h1))
    story.append(Paragraph(
        f'<font color="{TEXT_LIGHT.hexval()}" size="9">(Nur für Lehrer und Admins)</font>',
        ParagraphStyle("sub2", fontSize=9, textColor=TEXT_LIGHT, fontName=FONT, spaceAfter=4)
    ))
    story.append(divider())
    story.append(Paragraph(
        "Hier kannst du neue Benutzer (Schüler, Lehrer) anlegen und bestehende verwalten.",
        style_body
    ))
    story.append(Spacer(1, 6))

    story.append(Paragraph("NEUEN BENUTZER ERSTELLEN:", style_h2))
    story.extend(step_list([
        ("1.", 'Klicke auf <b>+ Neuen Benutzer erstellen</b>.'),
        ("2.", "Gib <b>Vorname</b> und <b>Nachname</b> ein."),
        ("3.", "Vergib einen <b>Benutzernamen</b> und ein <b>Passwort</b>."),
        ("4.", "Wähle die <b>Rolle</b> (Schüler oder Lehrer)."),
        ("5.", "Wähle optional eine <b>Stufe</b> und einen <b>Fachbereich</b>."),
        ("6.", 'Klicke auf <b>Erstellen</b>.'),
    ]))

    story.append(Spacer(1, 8))
    story.append(Paragraph("BENUTZER BEARBEITEN:", style_h2))
    story.append(Paragraph(
        "Klicke auf <b>Bearbeiten</b> neben dem Benutzer. Du kannst alle Felder ändern. "
        "Das Passwort-Feld leer lassen, wenn du es nicht ändern möchtest.",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.append(tip_box(
        "Lehrer können nur Schüler erstellen und verwalten. "
        "Admins können auch Lehrer-Konten anlegen."
    ))

    # ===================== 9. FACHBEREICHE =====================
    story.append(Spacer(1, 12))
    story.append(Paragraph("9. FACHBEREICHE VERWALTEN", style_h1))
    story.append(Paragraph(
        f'<font color="{TEXT_LIGHT.hexval()}" size="9">(Nur für Admins)</font>',
        ParagraphStyle("sub3", fontSize=9, textColor=TEXT_LIGHT, fontName=FONT, spaceAfter=4)
    ))
    story.append(divider())
    story.append(Paragraph(
        "Fachbereiche sind Kategorien, denen Benutzer zugeordnet werden können "
        "(z.B. Informatik, Elektrotechnik, Mechanik).",
        style_body
    ))
    story.append(Spacer(1, 6))
    story.extend(step_list([
        ("1.", 'Klicke auf <b>+ Neuen Fachbereich erstellen</b>.'),
        ("2.", "Gib den <b>Namen</b> des Fachbereichs ein."),
        ("3.", 'Klicke auf <b>Speichern</b> oder drücke <b>Enter</b>.'),
    ]))
    story.append(Spacer(1, 8))
    story.append(Paragraph(
        "Bestehende Fachbereiche kannst du in der Tabelle <b>bearbeiten</b> oder <b>löschen</b>.",
        style_body
    ))
    story.append(PageBreak())

    # ===================== 10. NAVIGATION =====================
    story.append(Paragraph("10. NAVIGATION &amp; SPRACHEINSTELLUNG", style_h1))
    story.append(divider())
    story.append(Paragraph(
        "Die Navigationsleiste befindet sich immer oben auf jeder Seite.",
        style_body
    ))
    story.append(Spacer(1, 6))

    story.append(Paragraph("AUF DEM COMPUTER (DESKTOP):", style_h2))
    nav_data = [
        [Paragraph("<b>ELEMENT</b>", th_style()),
         Paragraph("<b>POSITION</b>", th_style()),
         Paragraph("<b>FUNKTION</b>", th_style())],
        [Paragraph("<b>TecVoc-Logo</b>", style_body), "Links", "Klicken = zurück zur Startseite"],
        [Paragraph("<b>Sprach-Dropdown</b>", style_body), "Rechts", "App-Sprache ändern (DE/EN/IT)"],
        [Paragraph("<b>Benutzername</b>", style_body), "Rechts", "Zeigt deinen Namen und Rolle"],
        [Paragraph("<b>Abmelden</b>", style_body), "Rechts", "Abmelden und zurück zum Login"],
    ]
    nav_table = Table(nav_data, colWidths=[4*cm, 3*cm, 9*cm])
    nav_table.setStyle(std_table_style())
    story.append(nav_table)

    story.append(Spacer(1, 12))
    story.append(Paragraph("AUF DEM HANDY (MOBILE):", style_h2))
    story.append(Paragraph(
        "Auf dem Handy wird die Navigationsleiste kompakter dargestellt:",
        style_body
    ))
    story.extend(step_list([
        ("1.", "Oben rechts siehst du ein <b>Hamburger-Menü</b> (drei Striche)."),
        ("2.", "Klicke darauf, um das Menü zu öffnen."),
        ("3.", "Im Menü findest du: Sprachauswahl, deinen Namen und den Abmelden-Button."),
        ("4.", "Klicke auf ein Element oder außerhalb des Menüs, um es zu schließen."),
    ]))
    story.append(Spacer(1, 12))
    story.append(tip_box(
        "Das TecVoc-Logo oben links bringt dich immer zurück zur Startseite, "
        "egal auf welcher Seite du dich befindest."
    ))

    # ===================== SCHNELLREFERENZ =====================
    story.append(PageBreak())
    story.append(Paragraph("SCHNELLREFERENZ", style_h1))
    story.append(divider())
    story.append(Spacer(1, 6))

    ref_data = [
        [Paragraph("<b>ICH MÖCHTE...</b>", th_style()),
         Paragraph("<b>DAS MACHE ICH:</b>", th_style())],
        ["Vokabeln ansehen", "Startseite > Lernmodus"],
        ["Mein Wissen testen", "Startseite > Quiz Modus"],
        ["Übersetzungen üben", "Startseite > Schreibkontrolle"],
        ["Sprache der App ändern", "Oben rechts auf die Flagge klicken"],
        ["Zur Startseite zurück", "Auf das TecVoc-Logo klicken"],
        ["Abmelden", "Oben rechts auf Abmelden klicken"],
        ["Wörter filtern", "Dropdown-Filter oben auf der Seite nutzen"],
        ["Neues Wort anlegen *", "Startseite > Wortverwaltung > + Neues Wort"],
        ["Benutzer anlegen *", "Startseite > Benutzerverwaltung > + Neuer Benutzer"],
        ["Fachbereich anlegen **", "Startseite > Fachbereiche > + Neuer Fachbereich"],
    ]
    ref_table = Table(ref_data, colWidths=[6*cm, 10*cm])
    ref_table.setStyle(std_table_style())
    story.append(ref_table)
    story.append(Spacer(1, 8))
    story.append(Paragraph(
        f'<font color="{TEXT_LIGHT.hexval()}" size="9">* Nur für Lehrer und Admins  |  ** Nur für Admins</font>',
        ParagraphStyle("legend", fontSize=9, textColor=TEXT_LIGHT, fontName=FONT, spaceAfter=20)
    ))

    # Build
    doc.build(story)
    print("PDF erstellt: TecVoc_Benutzerhandbuch.pdf")

if __name__ == "__main__":
    build_pdf()
