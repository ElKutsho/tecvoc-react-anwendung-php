# -*- coding: utf-8 -*-
"""
TecVoc Benutzerhandbuch PDF-Generator
Erzeugt ein deutsches Benutzerhandbuch als PDF.
"""

from fpdf import FPDF
import os

BLUE = (41, 128, 185)


class HandbuchPDF(FPDF):
    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=20)

    def header(self):
        if self.page_no() > 1:
            self.set_font("Helvetica", "I", 8)
            self.set_text_color(140, 140, 140)
            self.cell(0, 8, "TecVoc  -  Benutzerhandbuch", align="R")
            self.ln(10)

    def footer(self):
        if self.page_no() > 1:
            self.set_y(-15)
            self.set_font("Helvetica", "", 8)
            self.set_text_color(140, 140, 140)
            self.cell(0, 10, str(self.page_no() - 1), align="C")

    def chapter_title(self, num, title):
        self.set_font("Helvetica", "B", 16)
        self.set_text_color(*BLUE)
        self.ln(4)
        self.cell(0, 10, f"{num}   {title}", new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(*BLUE)
        self.set_line_width(0.5)
        self.line(10, self.get_y(), 200, self.get_y())
        self.set_line_width(0.2)
        self.ln(6)

    def sub_title(self, title):
        self.set_font("Helvetica", "B", 12)
        self.set_text_color(*BLUE)
        self.cell(0, 8, title, new_x="LMARGIN", new_y="NEXT")
        self.ln(2)

    def body_text(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(30, 30, 30)
        self.multi_cell(0, 5.5, text, align="J")
        self.ln(3)

    def hint(self, text):
        self.set_font("Helvetica", "I", 9)
        self.set_text_color(100, 100, 100)
        self.multi_cell(0, 5, text, align="J")
        self.set_text_color(30, 30, 30)
        self.ln(3)


def create_handbuch():
    pdf = HandbuchPDF()
    pdf.set_title("TecVoc - Benutzerhandbuch")
    pdf.set_author("TecVoc")

    # ========== TITELSEITE ==========
    pdf.add_page()
    pdf.ln(55)
    pdf.set_font("Helvetica", "B", 30)
    pdf.set_text_color(*BLUE)
    pdf.cell(0, 16, "TecVoc", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_font("Helvetica", "", 16)
    pdf.set_text_color(80, 80, 80)
    pdf.cell(0, 10, "Benutzerhandbuch", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(15)
    pdf.set_draw_color(*BLUE)
    pdf.set_line_width(0.6)
    pdf.line(70, pdf.get_y(), 140, pdf.get_y())
    pdf.set_line_width(0.2)
    pdf.ln(15)
    pdf.set_font("Helvetica", "", 11)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 7, "Mehrsprachige Lernplattform fuer technisches Fachvokabular", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(0, 7, "tecvoc.tschuggmall.info", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(40)
    pdf.set_font("Helvetica", "", 10)
    pdf.cell(0, 7, "Maerz 2026", align="C", new_x="LMARGIN", new_y="NEXT")

    # ========== INHALTSVERZEICHNIS ==========
    pdf.add_page()
    pdf.set_font("Helvetica", "B", 16)
    pdf.set_text_color(*BLUE)
    pdf.cell(0, 10, "Inhaltsverzeichnis", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(6)

    toc_items = [
        ("1", "Einfuehrung"),
        ("2", "Anmeldung und erste Schritte"),
        ("3", "Die Startseite"),
        ("4", "Lernmodus"),
        ("5", "Quiz-Modus"),
        ("6", "Schreibkontrolle"),
        ("7", "Woerterverwaltung"),
        ("8", "Benutzerverwaltung"),
        ("9", "Fachbereichsverwaltung"),
        ("10", "Rollenuebersicht"),
    ]

    for num, title in toc_items:
        pdf.set_font("Helvetica", "", 11)
        pdf.set_text_color(30, 30, 30)
        pdf.cell(0, 7, f"{num}   {title}", new_x="LMARGIN", new_y="NEXT")

    # ========== 1. EINFUEHRUNG ==========
    pdf.ln(10)
    pdf.chapter_title(1, "Einfuehrung")

    pdf.body_text(
        "TecVoc ist eine webbasierte Lernplattform, die speziell fuer den technischen "
        "Fachunterricht entwickelt wurde. Die Anwendung ist unter der Adresse "
        "tecvoc.tschuggmall.info erreichbar und kann mit jedem modernen Webbrowser "
        "genutzt werden. Ziel der Plattform ist es, Schuelern das Erlernen und Ueberpruefen "
        "von technischem Fachvokabular in drei Sprachen zu ermoeglichen: Deutsch, Englisch "
        "und Italienisch."
    )

    pdf.body_text(
        "Die Anwendung bietet drei verschiedene Lernmodi an. Im Lernmodus koennen alle "
        "Vokabeln in einer filterbaren Tabelle durchgeblattert werden. Der Quiz-Modus "
        "praesentiert die Begriffe als Karteikarten, bei denen man die Uebersetzung erraten "
        "und sich anschliessend selbst bewerten muss. Die Schreibkontrolle verlangt, dass "
        "die Uebersetzung eines Begriffs eingetippt wird, wobei die Eingabe automatisch "
        "auf Richtigkeit geprueft wird."
    )

    pdf.body_text(
        "Neben den Lernfunktionen bietet TecVoc Verwaltungsbereiche fuer Vokabeln, "
        "Benutzerkonten und Fachbereiche. Der Zugriff auf diese Bereiche ist abhaengig "
        "von der Benutzerrolle. TecVoc unterscheidet drei Rollen: Schueler, Lehrer und "
        "Administrator. Schueler haben Zugriff auf alle Lernfunktionen und koennen die "
        "Vokabeln einsehen. Lehrer koennen darueber hinaus neue Vokabeln anlegen, bestehende "
        "bearbeiten oder loeschen sowie Schueler-Konten verwalten. Administratoren haben "
        "Vollzugriff auf saemtliche Funktionen, einschliesslich der Verwaltung von "
        "Fachbereichen und allen Benutzerkonten."
    )

    pdf.body_text(
        "Die gesamte Benutzeroberflaeche ist dreisprachig verfuegbar. Nach dem Login kann "
        "die Sprache der Oberflaeche zwischen Deutsch, Englisch und Italienisch umgeschaltet "
        "werden. Diese Einstellung wird gespeichert und bleibt auch bei spaeteren Sitzungen "
        "erhalten. Die Vokabeln selbst sind grundsaetzlich in allen drei Sprachen hinterlegt."
    )

    # ========== 2. ANMELDUNG ==========
    pdf.chapter_title(2, "Anmeldung und erste Schritte")

    pdf.body_text(
        "Um TecVoc zu nutzen, oeffnen Sie die Webseite tecvoc.tschuggmall.info in Ihrem "
        "Browser. Sie gelangen auf die Anmeldeseite, auf der sich das TecVoc-Logo und zwei "
        "Eingabefelder befinden: \"Benutzername\" und \"Passwort\". Geben Sie Ihre Zugangsdaten "
        "ein und klicken Sie auf die Schaltflaeche \"Login\". Sollten die Daten falsch sein, "
        "erscheint eine Fehlermeldung."
    )

    pdf.body_text(
        "Falls Ihr Konto so eingerichtet ist, dass beim ersten Login ein neues Passwort "
        "vergeben werden muss, werden Sie nach der Anmeldung automatisch dazu aufgefordert. "
        "Geben Sie in diesem Fall Ihr altes Passwort und ein neues Passwort ein und "
        "bestaetigen Sie die Aenderung."
    )

    pdf.body_text(
        "Unterhalb der Login-Schaltflaeche befindet sich ein Trenner mit dem Text \"oder\" "
        "und darunter die Schaltflaeche \"Als Gast fortfahren\". Wenn Sie TecVoc ohne "
        "eigenes Benutzerkonto ausprobieren moechten, koennen Sie diesen Gast-Zugang nutzen. "
        "Als Gast haben Sie Zugriff auf die Lernfunktionen (Lernmodus, Quiz und "
        "Schreibkontrolle), jedoch nicht auf die Verwaltungsbereiche."
    )

    pdf.body_text(
        "Nach der erfolgreichen Anmeldung koennen Sie die Sprache der Benutzeroberflaeche "
        "waehlen: Deutsch, Englisch oder Italienisch. Diese Auswahl laesst sich auch "
        "spaeter jederzeit ueber die Navigationsleiste aendern. In der Navigationsleiste "
        "am oberen Bildschirmrand sehen Sie ausserdem Ihren Namen, einen farbigen "
        "Rollenbuchstaben (A fuer Admin, T fuer Lehrer, S fuer Schueler, G fuer Gast) "
        "und die Schaltflaeche \"Abmelden\"."
    )

    # ========== 3. STARTSEITE ==========
    pdf.chapter_title(3, "Die Startseite")

    pdf.body_text(
        "Die Startseite ist die zentrale Anlaufstelle nach dem Login. Alle verfuegbaren "
        "Funktionen werden hier als Karten dargestellt. Je nach Benutzerrolle sind "
        "unterschiedlich viele Karten sichtbar."
    )

    pdf.body_text(
        "Fuer alle Benutzer sichtbar sind die drei Lernkarten: \"Lernmodus\" mit der "
        "Beschreibung \"Fachbegriffe durchblaettern und lernen\", \"Quiz Modus\" mit "
        "\"Teste dein Wissen mit Karteikarten\" und \"Schreibkontrolle\" mit \"Schreibe "
        "die Uebersetzung der Fachbegriffe\". Lehrer und Administratoren sehen zusaetzlich "
        "die Karten \"Wortverwaltung\" (\"Fachbegriffe erstellen und verwalten\") und "
        "\"Benutzerverwaltung\" (\"Benutzer erstellen und verwalten\"). Nur Administratoren "
        "sehen ausserdem die Karte \"Fachbereiche verwalten\" (\"Fachbereiche erstellen "
        "und verwalten\"). Ein Klick auf eine Karte oeffnet die jeweilige Funktion."
    )

    # ========== 4. LERNMODUS ==========
    pdf.chapter_title(4, "Lernmodus")

    pdf.body_text(
        "Der Lernmodus zeigt saemtliche Vokabeln in einer Tabelle an. Jede Zeile enthaelt "
        "den Begriff in der aktuell gewaehlten Hauptsprache, dazu weitere Sprachspalten, "
        "die Beschreibung, den Typ (z.B. Nomen, Verb), die Kategorie und das Niveau. Falls "
        "ein Bild zum Begriff hinterlegt ist, wird es ebenfalls angezeigt. Oberhalb der "
        "Tabelle steht die Gesamtanzahl der angezeigten Woerter."
    )

    pdf.body_text(
        "Ueber der Tabelle befindet sich eine Filterleiste mit drei Dropdown-Menues: "
        "\"Alle Kategorien\", \"Alle Typen\" und \"Alle Niveaus\". Wenn Sie einen Wert "
        "auswaehlen, werden nur noch die passenden Vokabeln angezeigt. Die Filter lassen "
        "sich beliebig kombinieren."
    )

    pdf.body_text(
        "Besonders nuetzlich zum Lernen ist die Sprachanzeige-Funktion. Ueber die "
        "Umschaltflaechen mit der Beschriftung \"Sprache anzeigen:\" koennen einzelne "
        "Sprachspalten ein- oder ausgeblendet werden. So koennen Sie z.B. die englische "
        "Spalte ausblenden, den deutschen Begriff lesen und versuchen, die englische "
        "Uebersetzung aus dem Gedaechtnis abzurufen, bevor Sie die Spalte wieder einblenden."
    )

    # ========== 5. QUIZ-MODUS ==========
    pdf.chapter_title(5, "Quiz-Modus")

    pdf.body_text(
        "Im Quiz-Modus werden die Vokabeln als Karteikarten dargestellt. Bevor das Quiz "
        "beginnt, sehen Sie einen Einstellungsbereich. Unter \"Antwortsprache\" waehlen Sie, "
        "in welcher Sprache die Loesung auf der Rueckseite der Karte angezeigt werden soll. "
        "Darunter koennen Sie ueber die Filterleiste die Vokabeln nach Kategorie, Typ und "
        "Niveau einschraenken. Ausserdem laesst sich die Reihenfolge einstellen: \"Der Reihe "
        "nach\" fuer die Standardsortierung oder \"Zufaellig\" fuer eine durchmischte "
        "Abfrage. Klicken Sie dann auf \"Quiz starten\"."
    )

    pdf.body_text(
        "Waehrend des Quiz sehen Sie oben einen Fortschrittsbalken, einen Zaehler "
        "(z.B. \"Wort 3 von 15\") und Ihren aktuellen Punktestand (\"Punkte: 2 / 3\"). "
        "Die Karteikarte zeigt auf der Vorderseite den Begriff mit dem Hinweis \"Karte "
        "umdrehen\". Ueberlegen Sie die Uebersetzung und klicken Sie dann auf die Karte. "
        "Auf der Rueckseite erscheint die Loesung zusammen mit der Beschreibung. "
        "Nun bewerten Sie sich selbst, indem Sie eine der beiden Schaltflaechen "
        "druecken: \"Richtig\" (gruener Haken) oder \"Falsch\" (rotes Kreuz)."
    )

    pdf.body_text(
        "Nach der letzten Karte erscheint die Ergebnisseite. Hier sehen Sie Ihren "
        "Prozentsatz, die Aufteilung in richtige und falsche Antworten sowie einen "
        "Fortschrittsbalken. Je nach Ergebnis wird ein passendes Symbol angezeigt. "
        "Ueber die Schaltflaeche \"Nochmal versuchen\" koennen Sie das Quiz wiederholen."
    )

    # ========== 6. SCHREIBKONTROLLE ==========
    pdf.chapter_title(6, "Schreibkontrolle")

    pdf.body_text(
        "Die Schreibkontrolle testet, ob Sie die Uebersetzungen korrekt schreiben koennen. "
        "Auf der Einstellungsseite waehlen Sie unter \"Zielsprachen\" aus, in welche "
        "Sprachen Sie uebersetzen moechten. Sie koennen eine oder mehrere Zielsprachen "
        "aktivieren. Wie beim Quiz stehen auch hier die Filter fuer Kategorie, Typ, Niveau "
        "und die Reihenfolge zur Verfuegung. Klicken Sie auf \"Schreibkontrolle starten\"."
    )

    pdf.body_text(
        "Waehrend der Schreibkontrolle wird oben ein Fortschrittsbalken und ein Zaehler "
        "angezeigt. Darunter erscheint der aktuelle Begriff, ggf. mit Bild, und der "
        "Hinweis \"Uebersetzung eintippen\". Fuer jede gewaehlte Zielsprache gibt es ein "
        "Eingabefeld, das mit dem Sprachnamen beschriftet ist. Tippen Sie die Uebersetzung "
        "ein und klicken Sie auf \"Pruefen\"."
    )

    pdf.body_text(
        "Nach dem Pruefen werden richtige Antworten gruen hervorgehoben und falsche rot. "
        "Bei einer falschen Antwort wird zusaetzlich die richtige Loesung unter dem Feld "
        "angezeigt (\"Richtige Antwort: ...\"). Klicken Sie dann auf \"Naechstes Wort\" "
        "um fortzufahren, oder auf \"Ergebnis anzeigen\" wenn es das letzte Wort war. "
        "Die Ergebnisseite zeigt wie beim Quiz den Prozentsatz und die Aufteilung in "
        "richtige und falsche Antworten. Mit \"Nochmal versuchen\" starten Sie erneut."
    )

    pdf.hint(
        "Die Gross- und Kleinschreibung wird bei der Pruefung beruecksichtigt. "
        "Achten Sie also auf die korrekte Schreibweise."
    )

    # ========== 7. WOERTERVERWALTUNG ==========
    pdf.chapter_title(7, "Woerterverwaltung")

    pdf.body_text(
        "Die Woerterverwaltung ist fuer Lehrer und Administratoren zugaenglich und "
        "dient zum Anlegen, Bearbeiten und Loeschen von Vokabeln. Die Seite zeigt den "
        "Titel \"Wortverwaltung\", ein Suchfeld (\"Suchen...\") und die Schaltflaeche "
        "\"+ Neues Wort erstellen\". Darunter befinden sich die drei Filter-Dropdowns "
        "fuer Kategorie, Typ und Niveau."
    )

    pdf.body_text(
        "Die Vokabeltabelle zeigt pro Zeile den Begriff auf Deutsch, Englisch und "
        "Italienisch sowie die zugeordnete Kategorie, den Typ und das Niveau. Rechts "
        "in jeder Zeile befinden sich die Aktions-Symbole: ein Stift zum Bearbeiten "
        "und ein Papierkorb zum Loeschen. Links befindet sich eine Checkbox zur "
        "Mehrfachauswahl. Wenn eine oder mehrere Checkboxen aktiviert sind, erscheint "
        "oben eine Schaltflaeche zum gesammelten Loeschen."
    )

    pdf.sub_title("Vokabel erstellen")

    pdf.body_text(
        "Ein Klick auf \"+ Neues Wort erstellen\" oeffnet ein Formular in einem "
        "ueberlagernden Fenster. Im oberen Bereich befinden sich drei Eingabefelder "
        "fuer den Begriff: \"Deutsch\", \"English\" und \"Italiano\". Darunter folgen "
        "drei Textfelder fuer optionale Beschreibungen: \"Beschreibung (DE)\", "
        "\"Beschreibung (EN)\" und \"Beschreibung (IT)\". Im naechsten Abschnitt "
        "waehlen Sie ueber Dropdowns die Kategorie, den Typ und das Niveau aus. "
        "Zuletzt koennen Sie ueber \"Bild auswaehlen\" ein Bild hochladen. Das Bild "
        "kann vor dem Speichern mit einem Zuschneidewerkzeug auf den gewuenschten "
        "Ausschnitt angepasst werden. Klicken Sie abschliessend auf \"Speichern\", "
        "um die Vokabel anzulegen, oder auf \"Abbrechen\", um den Vorgang abzubrechen."
    )

    pdf.sub_title("Bearbeiten und Loeschen")

    pdf.body_text(
        "Zum Bearbeiten klicken Sie auf das Stift-Symbol in der gewuenschten Zeile. "
        "Es oeffnet sich dasselbe Formular, vorausgefuellt mit den vorhandenen Daten. "
        "Nach Ihren Aenderungen klicken Sie auf \"Speichern\". Zum Loeschen klicken "
        "Sie auf das Papierkorb-Symbol. Es erscheint ein Bestaetigungsdialog mit der "
        "Frage \"Moechtest du dieses Wort wirklich loeschen?\". Erst nach Bestaetigung "
        "wird das Wort endgueltig entfernt. Fuer das Loeschen mehrerer Eintraege "
        "gleichzeitig waehlen Sie die gewuenschten Zeilen ueber die Checkboxen aus und "
        "klicken auf die Schaltflaeche oben. Auch hier folgt ein Bestaetigungsdialog."
    )

    pdf.hint("Geloeschte Vokabeln koennen nicht wiederhergestellt werden.")

    # ========== 8. BENUTZERVERWALTUNG ==========
    pdf.chapter_title(8, "Benutzerverwaltung")

    pdf.body_text(
        "Die Benutzerverwaltung steht Lehrern und Administratoren zur Verfuegung. "
        "Lehrer sehen und verwalten ausschliesslich Schueler-Konten, waehrend "
        "Administratoren Zugriff auf alle Benutzer haben. Die Seite zeigt den Titel "
        "\"Benutzerverwaltung\", ein Suchfeld und die Schaltflaeche \"+ Neuen Benutzer "
        "erstellen\". Die Filterleiste enthaelt hier drei Dropdowns: \"Rolle: Alle\", "
        "\"Alle Stufen\" und \"Alle Fachbereiche\"."
    )

    pdf.body_text(
        "Die Benutzertabelle zeigt Vorname und Nachname, Benutzername, Rolle (dargestellt "
        "als farbiges Abzeichen: rot fuer Admin, blau fuer Lehrer, gruen fuer Schueler), "
        "Stufe (Klasse 1-5), Fachbereich und das Datum des letzten Logins. Auch hier gibt "
        "es Checkboxen fuer die Mehrfachauswahl und Aktions-Symbole zum Bearbeiten und "
        "Loeschen."
    )

    pdf.sub_title("Benutzer erstellen")

    pdf.body_text(
        "Ueber \"+ Neuen Benutzer erstellen\" oeffnet sich ein Formular mit den Feldern "
        "\"Vorname\", \"Nachname\", \"Benutzername\" und \"Passwort\". Darunter befinden "
        "sich Dropdown-Felder fuer \"Rolle\", \"Stufe\" (mit den Werten 1 bis 5) und "
        "\"Fachbereich\". Welche Rollen zur Auswahl stehen, haengt von Ihrer eigenen "
        "Rolle ab: Lehrer koennen nur Schueler-Konten erstellen, Administratoren dagegen "
        "auch Lehrer- und Admin-Konten. Klicken Sie auf \"Erstellen\" um den Benutzer "
        "anzulegen."
    )

    pdf.sub_title("Bearbeiten und Loeschen")

    pdf.body_text(
        "Beim Bearbeiten eines Benutzers oeffnet sich dasselbe Formular mit den "
        "vorausgefuellten Daten. Das Passwortfeld zeigt den Hinweis \"Leer lassen, "
        "um aktuelles Passwort beizubehalten\". Das Loeschen funktioniert wie bei der "
        "Woerterverwaltung: einzeln ueber das Papierkorb-Symbol oder gesammelt ueber "
        "die Checkboxen, jeweils mit Bestaetigungsdialog."
    )

    # ========== 9. FACHBEREICHSVERWALTUNG ==========
    pdf.chapter_title(9, "Fachbereichsverwaltung")

    pdf.body_text(
        "Die Fachbereichsverwaltung ist ausschliesslich fuer Administratoren zugaenglich. "
        "Fachbereiche dienen zur organisatorischen Zuordnung von Benutzern zu technischen "
        "Abteilungen oder Schwerpunkten (z.B. Elektrotechnik). Die Seite zeigt eine "
        "einfache Tabelle mit den Spalten ID, Fachbereich und Aktionen sowie die "
        "Schaltflaeche \"+ Neuen Fachbereich erstellen\"."
    )

    pdf.body_text(
        "Beim Erstellen oder Bearbeiten oeffnet sich ein Formular mit drei Feldern: "
        "\"Fachbereich (Deutsch)\", \"Fachbereich (English)\" und \"Fachbereich "
        "(Italiano)\", da die Bezeichnungen in allen drei Sprachen hinterlegt werden. "
        "Das Loeschen erfolgt ueber das Papierkorb-Symbol mit Bestaetigungsdialog."
    )

    pdf.hint(
        "Wenn ein Fachbereich geloescht wird, verlieren zugeordnete Benutzer "
        "ihre Fachbereichszuordnung."
    )

    # ========== 10. ROLLENUEBERSICHT ==========
    pdf.add_page()
    pdf.chapter_title(10, "Rollenuebersicht")

    pdf.body_text(
        "Die folgende Tabelle zeigt, welche Funktionen fuer welche Benutzerrolle "
        "verfuegbar sind:"
    )
    pdf.ln(2)

    col_widths = [70, 25, 25, 25, 25]
    headers = ["Funktion", "Gast", "Schueler", "Lehrer", "Admin"]

    pdf.set_font("Helvetica", "B", 9)
    pdf.set_fill_color(*BLUE)
    pdf.set_text_color(255, 255, 255)
    for i, h in enumerate(headers):
        pdf.cell(col_widths[i], 8, h, border=1, fill=True, align="C")
    pdf.ln()

    permissions = [
        ("Lernmodus", "Ja", "Ja", "Ja", "Ja"),
        ("Quiz-Modus", "Ja", "Ja", "Ja", "Ja"),
        ("Schreibkontrolle", "Ja", "Ja", "Ja", "Ja"),
        ("Vokabeln anzeigen", "Nein", "Ja", "Ja", "Ja"),
        ("Vokabeln erstellen", "Nein", "Ja", "Ja", "Ja"),
        ("Vokabeln bearbeiten/loeschen", "Nein", "Nein", "Ja", "Ja"),
        ("Benutzer verwalten", "Nein", "Nein", "Ja*", "Ja"),
        ("Fachbereiche verwalten", "Nein", "Nein", "Nein", "Ja"),
    ]

    pdf.set_font("Helvetica", "", 9)
    fill = False
    for row in permissions:
        if fill:
            pdf.set_fill_color(235, 245, 252)
        else:
            pdf.set_fill_color(255, 255, 255)
        for i, val in enumerate(row):
            align = "L" if i == 0 else "C"
            pdf.set_text_color(30, 30, 30)
            pdf.set_font("Helvetica", "", 9)
            pdf.cell(col_widths[i], 7, val, border=1, fill=True, align=align)
        pdf.ln()
        fill = not fill

    pdf.ln(3)
    pdf.set_text_color(100, 100, 100)
    pdf.set_font("Helvetica", "I", 9)
    pdf.cell(0, 5, "* Lehrer koennen nur Schueler-Konten verwalten.", new_x="LMARGIN", new_y="NEXT")

    # Output
    output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "TecVoc_Benutzerhandbuch.pdf")
    pdf.output(output_path)
    print(f"Benutzerhandbuch wurde erstellt: {output_path}")
    return output_path


if __name__ == "__main__":
    create_handbuch()
