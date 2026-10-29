import sys
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

# Exact Color Palette from user's reference images
COLOR_MAROON = RGBColor(128, 24, 27)    # #80181B deep blood maroon
COLOR_CREAM  = RGBColor(250, 246, 238)  # #FAF6EE warm ivory cream
COLOR_WHITE  = RGBColor(255, 255, 255)  # #FFFFFF pure white
COLOR_DARK   = RGBColor(26, 26, 26)     # #1A1A1A soft charcoal text
COLOR_DIM    = RGBColor(100, 100, 100)  # #646464 muted text
COLOR_BORDER = RGBColor(140, 30, 35)    # maroon outline

FONT_DISPLAY = "Trebuchet MS"
FONT_BODY    = "Arial"

def create_deck(output_path):
    prs = Presentation()
    # 16:9 Widescreen standard
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    def add_page_badge(slide, page_num, total_pages=6, is_dark_bg=False):
        # Pill badge in bottom right: e.g. "Page 1 / 6"
        pill = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE,
            Inches(11.4), Inches(6.6), Inches(1.5), Inches(0.5)
        )
        pill.fill.solid()
        pill.fill.fore_color.rgb = RGBColor(40, 40, 40) if is_dark_bg else RGBColor(50, 50, 50)
        pill.line.fill.background()
        tf = pill.text_frame
        tf.word_wrap = False
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = tf.paragraphs[0]
        p.text = f"Page {page_num} / {total_pages}"
        p.alignment = PP_ALIGN.CENTER
        p.font.name = FONT_DISPLAY
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE

    def add_clover_icons(slide, left, top, color):
        # 3 clover / star symbols: ♣ ♣ ♣
        tx = slide.shapes.add_textbox(left, top, Inches(1.5), Inches(0.4))
        p = tx.text_frame.paragraphs[0]
        p.text = "♣ ♣ ♣"
        p.font.size = Pt(16)
        p.font.color.rgb = color

    # ==========================================
    # SLIDE 1: INTRODUCTION (Page 1 / 6)
    # Asymmetrical Maroon & Cream Split
    # ==========================================
    s1 = prs.slides.add_slide(blank_layout)
    
    # Left Half: Solid Maroon
    left_bg = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(7.2), Inches(7.5))
    left_bg.fill.solid()
    left_bg.fill.fore_color.rgb = COLOR_MAROON
    left_bg.line.fill.background()

    # Right Half: Warm Cream
    right_bg = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(7.2), Inches(0), Inches(6.133), Inches(7.5))
    right_bg.fill.solid()
    right_bg.fill.fore_color.rgb = COLOR_CREAM
    right_bg.line.fill.background()

    # Left text: LIFELINK
    tx_title = s1.shapes.add_textbox(Inches(0.8), Inches(3.1), Inches(6.0), Inches(1.8))
    tf1 = tx_title.text_frame
    tf1.word_wrap = True
    p1 = tf1.paragraphs[0]
    p1.text = "LIFELINK"
    p1.font.name = FONT_DISPLAY
    p1.font.size = Pt(46)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_WHITE
    p1.alignment = PP_ALIGN.CENTER
    
    p2 = tf1.add_paragraph()
    p2.text = "Real-time emergency blood donation platform"
    p2.font.name = FONT_BODY
    p2.font.size = Pt(18)
    p2.font.color.rgb = COLOR_CREAM
    p2.alignment = PP_ALIGN.CENTER

    # Overlapping Tech Stack White Box (Top Center Straddling)
    box_tech = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(5.4), Inches(0.6), Inches(2.6), Inches(2.0))
    box_tech.fill.solid()
    box_tech.fill.fore_color.rgb = COLOR_WHITE
    box_tech.line.color.rgb = COLOR_BORDER
    box_tech.line.width = Pt(2.5)
    tf_tech = box_tech.text_frame
    tf_tech.vertical_anchor = MSO_ANCHOR.MIDDLE
    
    pt1 = tf_tech.paragraphs[0]
    pt1.text = "Node.js"
    pt1.font.name = FONT_DISPLAY
    pt1.font.size = Pt(20)
    pt1.font.bold = True
    pt1.font.color.rgb = COLOR_MAROON
    pt1.alignment = PP_ALIGN.CENTER

    pt2 = tf_tech.add_paragraph()
    pt2.text = "Express\nVanilla JS"
    pt2.font.name = FONT_BODY
    pt2.font.size = Pt(16)
    pt2.font.color.rgb = COLOR_MAROON
    pt2.alignment = PP_ALIGN.CENTER

    # Right Content: INTRODUCTION
    tx_intro = s1.shapes.add_textbox(Inches(8.0), Inches(2.8), Inches(4.8), Inches(3.5))
    tf_intro = tx_intro.text_frame
    tf_intro.word_wrap = True
    
    pi1 = tf_intro.paragraphs[0]
    pi1.text = "INTRODUCTION"
    pi1.font.name = FONT_DISPLAY
    pi1.font.size = Pt(36)
    pi1.font.bold = True
    pi1.font.color.rgb = COLOR_MAROON
    
    pi2 = tf_intro.add_paragraph()
    pi2.text = (
        "LifeLink is a full-stack, real-time emergency health informatics web application. "
        "It connects blood donors, patients and hospitals, finds compatible donors near a hospital "
        "within seconds, and alerts them simultaneously by SMS, WhatsApp and email."
    )
    pi2.font.name = FONT_BODY
    pi2.font.size = Pt(15)
    pi2.font.color.rgb = COLOR_DARK
    pi2.space_before = Pt(16)

    add_clover_icons(s1, Inches(11.8), Inches(0.6), COLOR_MAROON)
    add_page_badge(s1, 1)

    # ==========================================
    # SLIDE 2: PROBLEM STATEMENT (Page 2 / 6)
    # Cream Background + Tall Maroon Card
    # ==========================================
    s2 = prs.slides.add_slide(blank_layout)
    bg2 = s2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg2.fill.solid()
    bg2.fill.fore_color.rgb = COLOR_CREAM
    bg2.line.fill.background()

    # Left Content: Problem Statement
    tx_prob = s2.shapes.add_textbox(Inches(0.8), Inches(1.0), Inches(6.0), Inches(3.0))
    tf_prob = tx_prob.text_frame
    tf_prob.word_wrap = True
    
    pp1 = tf_prob.paragraphs[0]
    pp1.text = "PROBLEM\nSTATEMENT"
    pp1.font.name = FONT_DISPLAY
    pp1.font.size = Pt(36)
    pp1.font.bold = True
    pp1.font.color.rgb = COLOR_MAROON
    
    pp2 = tf_prob.add_paragraph()
    pp2.text = (
        "Finding a compatible blood donor in an emergency is slow and manual. "
        "There is no quick way to locate nearby donors, check blood group compatibility and eligibility, "
        "and alert them in time, so patients and hospitals lose critical minutes."
    )
    pp2.font.name = FONT_BODY
    pp2.font.size = Pt(15)
    pp2.font.color.rgb = COLOR_DARK
    pp2.space_before = Pt(14)

    # Overlapping White Box on Left: "Slow manual search"
    box_slow = s2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(4.5), Inches(4.6), Inches(2.2), Inches(2.2))
    box_slow.fill.solid()
    box_slow.fill.fore_color.rgb = COLOR_WHITE
    box_slow.line.color.rgb = COLOR_BORDER
    box_slow.line.width = Pt(2)
    tf_slow = box_slow.text_frame
    tf_slow.vertical_anchor = MSO_ANCHOR.MIDDLE
    ps1 = tf_slow.paragraphs[0]
    ps1.text = "Slow"
    ps1.font.name = FONT_DISPLAY
    ps1.font.size = Pt(20)
    ps1.font.bold = True
    ps1.font.color.rgb = COLOR_MAROON
    ps1.alignment = PP_ALIGN.CENTER
    ps2 = tf_slow.add_paragraph()
    ps2.text = "manual\nsearch"
    ps2.font.name = FONT_BODY
    ps2.font.size = Pt(17)
    ps2.font.color.rgb = COLOR_MAROON
    ps2.alignment = PP_ALIGN.CENTER

    # Right Tall Solid Maroon Box: "EVERY MINUTE MATTERS"
    box_rt = s2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(7.5), Inches(0.8), Inches(5.0), Inches(5.8))
    box_rt.fill.solid()
    box_rt.fill.fore_color.rgb = COLOR_MAROON
    box_rt.line.fill.background()
    tf_rt = box_rt.text_frame
    tf_rt.vertical_anchor = MSO_ANCHOR.MIDDLE
    prt1 = tf_rt.paragraphs[0]
    prt1.text = "EVERY MINUTE MATTERS"
    prt1.font.name = FONT_DISPLAY
    prt1.font.size = Pt(30)
    prt1.font.bold = True
    prt1.font.color.rgb = COLOR_WHITE
    prt1.alignment = PP_ALIGN.CENTER
    prt2 = tf_rt.add_paragraph()
    prt2.text = "Slow, manual donor search costs critical time."
    prt2.font.name = FONT_BODY
    prt2.font.size = Pt(18)
    prt2.font.color.rgb = COLOR_CREAM
    prt2.alignment = PP_ALIGN.CENTER
    prt2.space_before = Pt(12)

    add_clover_icons(s2, Inches(0.8), Inches(6.5), COLOR_MAROON)
    add_page_badge(s2, 2)

    # ==========================================
    # SLIDE 3: COMPONENTS USED (Page 3 / 6)
    # 3 Maroon Cards + Curved Connectors
    # ==========================================
    s3 = prs.slides.add_slide(blank_layout)
    bg3 = s3.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg3.fill.solid()
    bg3.fill.fore_color.rgb = COLOR_CREAM
    bg3.line.fill.background()

    # Title: COMPONENTS USED
    tx_comp_title = s3.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(8.0), Inches(1.0))
    p_ct = tx_comp_title.text_frame.paragraphs[0]
    p_ct.text = "COMPONENTS USED"
    p_ct.font.name = FONT_DISPLAY
    p_ct.font.size = Pt(36)
    p_ct.font.bold = True
    p_ct.font.color.rgb = COLOR_MAROON

    cards_data = [
        ("FRONTEND", "HTML - CSS - JS", "FRONTEND", "Vanilla JavaScript SPA with Leaflet.js and OpenStreetMap maps, split into a customer portal and an admin station.", Inches(1.2)),
        ("BACKEND", "Node + Express", "BACKEND", "Express REST APIs with bcryptjs, google-auth-library and Nodemailer for secure login and email alerts.", Inches(5.1)),
        ("DATA", "JSON store", "DATABASE & SERVICES", "Atomic JSON file database (db.json) with a seed backup, plus Google Identity, SMS and WhatsApp alert channels.", Inches(9.0))
    ]

    for top_tag, sub_tag, section_tag, body_txt, left_pos in cards_data:
        # Solid Maroon Card
        cd = s3.shapes.add_shape(MSO_SHAPE.RECTANGLE, left_pos, Inches(2.2), Inches(3.0), Inches(2.2))
        cd.fill.solid()
        cd.fill.fore_color.rgb = COLOR_MAROON
        cd.line.fill.background()
        tf_c = cd.text_frame
        tf_c.vertical_anchor = MSO_ANCHOR.MIDDLE
        pc1 = tf_c.paragraphs[0]
        pc1.text = top_tag
        pc1.font.name = FONT_DISPLAY
        pc1.font.size = Pt(22)
        pc1.font.bold = True
        pc1.font.color.rgb = COLOR_WHITE
        pc1.alignment = PP_ALIGN.CENTER
        pc2 = tf_c.add_paragraph()
        pc2.text = sub_tag
        pc2.font.name = FONT_BODY
        pc2.font.size = Pt(14)
        pc2.font.color.rgb = COLOR_CREAM
        pc2.alignment = PP_ALIGN.CENTER

        # Detailed Description underneath
        tx_desc = s3.shapes.add_textbox(left_pos, Inches(4.6), Inches(3.0), Inches(2.0))
        tf_d = tx_desc.text_frame
        tf_d.word_wrap = True
        pd1 = tf_d.paragraphs[0]
        pd1.text = section_tag
        pd1.font.name = FONT_DISPLAY
        pd1.font.size = Pt(14)
        pd1.font.bold = True
        pd1.font.color.rgb = COLOR_MAROON
        pd1.alignment = PP_ALIGN.CENTER
        pd2 = tf_d.add_paragraph()
        pd2.text = body_txt
        pd2.font.name = FONT_BODY
        pd2.font.size = Pt(12)
        pd2.font.color.rgb = COLOR_DARK
        pd2.alignment = PP_ALIGN.CENTER
        pd2.space_before = Pt(6)

    add_page_badge(s3, 3)

    # ==========================================
    # SLIDE 4: SYSTEM WORKFLOW (Page 4 / 6)
    # Tactical Radar & Automated 15km Flow
    # ==========================================
    s4 = prs.slides.add_slide(blank_layout)
    bg4 = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg4.fill.solid()
    bg4.fill.fore_color.rgb = COLOR_CREAM
    bg4.line.fill.background()

    # Title: WORKFLOW & RADAR
    tx_w_title = s4.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(8.0), Inches(1.0))
    pw = tx_w_title.text_frame.paragraphs[0]
    pw.text = "HOW IT WORKS: 15KM DISPATCH"
    pw.font.name = FONT_DISPLAY
    pw.font.size = Pt(36)
    pw.font.bold = True
    pw.font.color.rgb = COLOR_MAROON

    steps = [
        ("01", "PATIENT EMERGENCY", "Attendant or hospital broadcasts emergency request (e.g., A+ needed at KVG Hospital Sullia).", Inches(0.9)),
        ("02", "HAVERSINE RADAR", "Haversine distance algorithm calculates spherical proximity; strictly filters donors within 15 km.", Inches(3.9)),
        ("03", "ABO/RH MATCHING", "Cross-checks biological transfusion matrix (O- universal donor, A+ takes A+, A-, O+, O-).", Inches(6.9)),
        ("04", "INSTANT BROADCAST", "Delivers alerts across SMS, WhatsApp 1-click deep links, and Nodemailer HTML in < 3 seconds.", Inches(9.9))
    ]

    for num, h_txt, b_txt, l_pos in steps:
        # Step card
        sc = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, l_pos, Inches(2.2), Inches(2.6), Inches(3.8))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_WHITE
        sc.line.color.rgb = COLOR_BORDER
        sc.line.width = Pt(1.5)
        
        tfs = sc.text_frame
        tfs.word_wrap = True
        
        ps1 = tfs.paragraphs[0]
        ps1.text = num
        ps1.font.name = FONT_DISPLAY
        ps1.font.size = Pt(28)
        ps1.font.bold = True
        ps1.font.color.rgb = COLOR_MAROON

        ps2 = tfs.add_paragraph()
        ps2.text = h_txt
        ps2.font.name = FONT_DISPLAY
        ps2.font.size = Pt(14)
        ps2.font.bold = True
        ps2.font.color.rgb = COLOR_DARK
        ps2.space_before = Pt(6)

        ps3 = tfs.add_paragraph()
        ps3.text = b_txt
        ps3.font.name = FONT_BODY
        ps3.font.size = Pt(12)
        ps3.font.color.rgb = COLOR_DIM
        ps3.space_before = Pt(8)

    add_clover_icons(s4, Inches(0.8), Inches(6.6), COLOR_MAROON)
    add_page_badge(s4, 4)

    # ==========================================
    # SLIDE 5: FEATURES (Page 5 / 6)
    # Banner + 3 Category Lists
    # ==========================================
    s5 = prs.slides.add_slide(blank_layout)
    bg5 = s5.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg5.fill.solid()
    bg5.fill.fore_color.rgb = COLOR_CREAM
    bg5.line.fill.background()

    # Title: FEATURES
    tx_f_title = s5.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(6.0), Inches(1.2))
    pf1 = tx_f_title.text_frame.paragraphs[0]
    pf1.text = "FEATURES"
    pf1.font.name = FONT_DISPLAY
    pf1.font.size = Pt(36)
    pf1.font.bold = True
    pf1.font.color.rgb = COLOR_MAROON
    
    pf2 = tx_f_title.text_frame.add_paragraph()
    pf2.text = "LifeLink serves donors and patients on a public portal, and administrators on an isolated command station."
    pf2.font.name = FONT_BODY
    pf2.font.size = Pt(13)
    pf2.font.color.rgb = COLOR_DARK
    pf2.space_before = Pt(4)

    # Left Solid Maroon Box: "FIND. MATCH. ALERT."
    box_fma = s5.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(2.6), Inches(5.8), Inches(3.2))
    box_fma.fill.solid()
    box_fma.fill.fore_color.rgb = COLOR_MAROON
    box_fma.line.fill.background()
    tf_fma = box_fma.text_frame
    tf_fma.vertical_anchor = MSO_ANCHOR.MIDDLE
    
    pfma1 = tf_fma.paragraphs[0]
    pfma1.text = "FIND. MATCH. ALERT."
    pfma1.font.name = FONT_DISPLAY
    pfma1.font.size = Pt(32)
    pfma1.font.bold = True
    pfma1.font.color.rgb = COLOR_WHITE
    pfma1.alignment = PP_ALIGN.CENTER

    pfma2 = tf_fma.add_paragraph()
    pfma2.text = "Compatible donors within 15 km, in seconds"
    pfma2.font.name = FONT_BODY
    pfma2.font.size = Pt(18)
    pfma2.font.color.rgb = COLOR_CREAM
    pfma2.alignment = PP_ALIGN.CENTER
    pfma2.space_before = Pt(8)

    # Right Content: 3 Categories
    tx_cats = s5.shapes.add_textbox(Inches(7.2), Inches(1.6), Inches(5.4), Inches(5.2))
    tf_cats = tx_cats.text_frame
    tf_cats.word_wrap = True

    # 1. FOR DONORS & PATIENTS
    p_c1 = tf_cats.paragraphs[0]
    p_c1.text = "FOR DONORS & PATIENTS"
    p_c1.font.name = FONT_DISPLAY
    p_c1.font.size = Pt(15)
    p_c1.font.bold = True
    p_c1.font.color.rgb = COLOR_MAROON

    for bullet in [
        "Leaflet map with radius circles (5–100 km)",
        "Donoro 90-day cooldown ring & .ics calendar sync",
        "5-point clinical medical pre-screening",
        "Verifiable printable Lifesaver certificate (+3 lives)"
    ]:
        pb = tf_cats.add_paragraph()
        pb.text = f"•  {bullet}"
        pb.font.name = FONT_BODY
        pb.font.size = Pt(12)
        pb.font.color.rgb = COLOR_DARK
        pb.space_before = Pt(2)

    # 2. FOR ADMINISTRATORS
    p_c2 = tf_cats.add_paragraph()
    p_c2.text = "FOR ADMINISTRATORS"
    p_c2.font.name = FONT_DISPLAY
    p_c2.font.size = Pt(15)
    p_c2.font.bold = True
    p_c2.font.color.rgb = COLOR_MAROON
    p_c2.space_before = Pt(14)

    for bullet in [
        "Live KPIs and real session monitoring feed",
        "Donor verification badges and role management",
        "Blood bank inventory editor across 4 regional hospitals",
        "One-click 15 km emergency dispatch trigger"
    ]:
        pb = tf_cats.add_paragraph()
        pb.text = f"•  {bullet}"
        pb.font.name = FONT_BODY
        pb.font.size = Pt(12)
        pb.font.color.rgb = COLOR_DARK
        pb.space_before = Pt(2)

    # 3. MULTI-CHANNEL ALERTS
    p_c3 = tf_cats.add_paragraph()
    p_c3.text = "MULTI-CHANNEL ALERTS"
    p_c3.font.name = FONT_DISPLAY
    p_c3.font.size = Pt(15)
    p_c3.font.bold = True
    p_c3.font.color.rgb = COLOR_MAROON
    p_c3.space_before = Pt(14)

    for bullet in [
        "SMS alert payloads directly to donor SIMs",
        "WhatsApp 1-click deep links for pre-filled chat",
        "HTML emails with direct Accept & Call actions"
    ]:
        pb = tf_cats.add_paragraph()
        pb.text = f"•  {bullet}"
        pb.font.name = FONT_BODY
        pb.font.size = Pt(12)
        pb.font.color.rgb = COLOR_DARK
        pb.space_before = Pt(2)

    add_clover_icons(s5, Inches(0.8), Inches(6.5), COLOR_MAROON)
    add_page_badge(s5, 5)

    # ==========================================
    # SLIDE 6: CONCLUSION (Page 6 / 6)
    # Solid Maroon Background + 3 Floating White Cards
    # ==========================================
    s6 = prs.slides.add_slide(blank_layout)
    bg6 = s6.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg6.fill.solid()
    bg6.fill.fore_color.rgb = COLOR_MAROON
    bg6.line.fill.background()

    # Title: CONCLUSION
    tx_concl = s6.shapes.add_textbox(Inches(0.8), Inches(0.8), Inches(6.0), Inches(1.0))
    pcc = tx_concl.text_frame.paragraphs[0]
    pcc.text = "CONCLUSION"
    pcc.font.name = FONT_DISPLAY
    pcc.font.size = Pt(36)
    pcc.font.bold = True
    pcc.font.color.rgb = COLOR_WHITE

    add_clover_icons(s6, Inches(11.8), Inches(0.8), COLOR_WHITE)

    # 3 Floating White Cards
    concl_cards = [
        ("FAST", "response", "FASTER RESPONSE", "Automated donor search and dispatch shorten the time to reach compatible donors from hours to minutes.", Inches(1.6), Inches(2.6)),
        ("MULTI", "channel", "MULTI-CHANNEL", "SMS, WhatsApp links and HTML emails go out together, so donors are reached quickly across any device.", Inches(5.3), Inches(1.6)),
        ("SAFE", "matching", "SAFE MATCHING", "ABO/Rh matching, pre-screening and the 90-day cooldown keep donation safe for both patient and donor.", Inches(9.0), Inches(2.2))
    ]

    for top_t, sub_t, header_t, desc_t, left_p, top_p in concl_cards:
        # Floating White Box
        fc = s6.shapes.add_shape(MSO_SHAPE.RECTANGLE, left_p, top_p, Inches(2.8), Inches(2.6))
        fc.fill.solid()
        fc.fill.fore_color.rgb = COLOR_WHITE
        fc.line.fill.background()
        
        tff = fc.text_frame
        tff.vertical_anchor = MSO_ANCHOR.MIDDLE
        pf1 = tff.paragraphs[0]
        pf1.text = top_t
        pf1.font.name = FONT_DISPLAY
        pf1.font.size = Pt(28)
        pf1.font.bold = True
        pf1.font.color.rgb = COLOR_MAROON
        pf1.alignment = PP_ALIGN.CENTER
        
        pf2 = tff.add_paragraph()
        pf2.text = sub_t
        pf2.font.name = FONT_BODY
        pf2.font.size = Pt(16)
        pf2.font.color.rgb = COLOR_MAROON
        pf2.alignment = PP_ALIGN.CENTER

        # White Text Underneath Box
        tx_u = s6.shapes.add_textbox(left_p, top_p + Inches(2.8), Inches(2.8), Inches(1.6))
        tfu = tx_u.text_frame
        tfu.word_wrap = True
        pu1 = tfu.paragraphs[0]
        pu1.text = header_t
        pu1.font.name = FONT_DISPLAY
        pu1.font.size = Pt(14)
        pu1.font.bold = True
        pu1.font.color.rgb = COLOR_WHITE
        pu1.alignment = PP_ALIGN.CENTER
        
        pu2 = tfu.add_paragraph()
        pu2.text = desc_t
        pu2.font.name = FONT_BODY
        pu2.font.size = Pt(12)
        pu2.font.color.rgb = COLOR_CREAM
        pu2.alignment = PP_ALIGN.CENTER
        pu2.space_before = Pt(6)

    # Footer Quote: "Every second counts. LifeLink connects donors to lives."
    tx_quote = s6.shapes.add_textbox(Inches(0.8), Inches(6.5), Inches(8.0), Inches(0.6))
    pq = tx_quote.text_frame.paragraphs[0]
    pq.text = "Every second counts. LifeLink connects donors to lives."
    pq.font.name = FONT_BODY
    pq.font.italic = True
    pq.font.size = Pt(16)
    pq.font.color.rgb = COLOR_CREAM

    add_page_badge(s6, 6, is_dark_bg=True)

    prs.save(output_path)
    print(f"Presentation saved successfully to {output_path}")

if __name__ == "__main__":
    out_dir = r"c:\Users\MOHAMMED SHAHAD\OneDrive\Documents\Desktop\blood donation"
    os.makedirs(out_dir, exist_ok=True)
    out_file = os.path.join(out_dir, "LifeLink_Presentation.pptx")
    create_deck(out_file)
