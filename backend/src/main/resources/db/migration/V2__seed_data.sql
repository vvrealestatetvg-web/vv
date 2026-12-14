-- ============================================================================
-- V2: Initial confirmed business data for V.V Real Estate
-- ============================================================================

INSERT INTO business_settings (setting_key, setting_value) VALUES
('business_name', 'V.V Real Estate'),
('founder_name', 'R. Krishnamoorthy'),
('established_year', '2011'),
('office_address', 'Near Sub Registrar Office, Thiruvalangadu, Tiruvallur District, Tamil Nadu, India'),
('office_address_tamil', 'சார்பதிவாளர் அலுவலகம் அருகில், திருவாலங்காடு, திருவள்ளூர் மாவட்டம், தமிழ்நாடு, இந்தியா'),
('contact_number', '+91 9791598189'),
('whatsapp_number', '+91 9791598189'),
('whatsapp_enabled', 'true'),
('google_maps_url', 'https://share.google/XxUYCZZ2AcPjRrqM6'),
('tagline_en', 'Your Property. Our Responsibility.'),
('tagline_ta', 'உங்கள் சொத்து, எங்கள் பொறுப்பு.'),
('working_hours_mon_sat', '9:00 AM – 6:00 PM'),
('working_hours_sun', '9:00 AM – 1:00 PM'),
('appointment_duration_minutes', '30'),
('office_photo_url', '/images/office-photo.jpg'),
('property_types_config', 'PLOT_LAND,HOME'),
('data_retention_days', '730');

-- ISO DayOfWeek: 1=Monday ... 6=Saturday (9:00-18:00), 7=Sunday (9:00-13:00)
INSERT INTO business_hours (day_of_week, opening_time, closing_time, active) VALUES
(1, '09:00:00', '18:00:00', TRUE),
(2, '09:00:00', '18:00:00', TRUE),
(3, '09:00:00', '18:00:00', TRUE),
(4, '09:00:00', '18:00:00', TRUE),
(5, '09:00:00', '18:00:00', TRUE),
(6, '09:00:00', '18:00:00', TRUE),
(7, '09:00:00', '13:00:00', TRUE);

INSERT INTO locations (location_name, tamil_name, display_order, active) VALUES
('Thiruvallur and surroundings', 'திருவள்ளூர் மற்றும் சுற்றுவட்டார பகுதிகள்', 1, TRUE),
('Veppampattu', 'வேப்பம்பட்டு', 2, TRUE),
('Chennai and surroundings', 'சென்னை மற்றும் சுற்றுவட்டார பகுதிகள்', 3, TRUE),
('Thiruvalangadu', 'திருவாலங்காடு', 4, TRUE),
('Thiruthani', 'திருத்தணி', 5, TRUE),
('Mappedu', 'மாப்பேடு', 6, TRUE),
('Arakkonam', 'அரக்கோணம்', 7, TRUE),
('Other nearby locations', 'பிற அருகிலுள்ள இடங்கள்', 8, TRUE);

INSERT INTO services (slug, service_name, tamil_name, description, tamil_description, category, external_url, display_order, active) VALUES
('real-estate', 'Real Estate Services', 'ரியல் எஸ்டேட் சேவைகள்',
 'Guided property buying, selling, renting, and leasing consultation for residential plots, land, houses, villas, and apartments.',
 'மனைகள், நிலங்கள், தனி வீடுகள், வில்லாக்கள் மற்றும் அடுக்குமாடி குடியிருப்புகளை வாங்க, விற்க, வாடகை மற்றும் குத்தகைக்கு எடுக்க வழிகாட்டப்பட்ட ஆலோசனை.',
 'BUSINESS', '/services/real-estate', 1, TRUE),
('layout-development', 'Layout Development', 'மனைப்பிரிவு மேம்பாடு',
 'Residential layout development consultation, landowner coordination, and structured development planning assistance.',
 'குடியிருப்பு மனைப்பிரிவு மேம்பாட்டு ஆலோசனை, நில உரிமையாளர் ஒருங்கிணைப்பு மற்றும் திட்டமிடல் உதவி.',
 'BUSINESS', '/services/layout-development', 2, TRUE),
('legal-verification', 'Legal Verification', 'சட்டப்பூர்வ சரிபார்ப்பு உதவி',
 'Assistance with document review coordination and preliminary property title history verification before your transaction.',
 'சொத்து பரிவர்த்தனைக்கு முன் ஆவண சரிபார்ப்பு ஒருங்கிணைப்பு மற்றும் பூர்வாங்க உரிமை வரலாறு ஆய்வு உதவி.',
 'BUSINESS', '/services/documentation#legal-verification', 3, TRUE),
('patta-transfer', 'Patta Transfer', 'பட்டா மாற்றம் உதவி',
 'Guided support for Patta transfer applications, sub-division coordination, and land record follow-up.',
 'பட்டா பெயர் மாற்றம் விண்ணப்பம், உட்பிரிவு ஒருங்கிணைப்பு மற்றும் நில ஆவண வழிகாட்டுதல்.',
 'BUSINESS', '/services/documentation#patta-transfer', 4, TRUE),
('property-documentation', 'Property Documentation', 'சொத்து ஆவண சேவைகள்',
 'End-to-end documentation preparation support, sale deed coordination, and registration process guidance.',
 'பத்திரப் பதிவு ஆவண தயாரிப்பு உதவி, விற்பனை பத்திர ஒருங்கிணைப்பு மற்றும் பதிவு செயல்முறை வழிகாட்டுதல்.',
 'BUSINESS', '/services/documentation#documentation', 5, TRUE),
('view-patta-chitta', 'View Patta / Chitta', 'பட்டா / சிட்டா பார்க்க',
 'Official Tamil Nadu e-Services portal to view Patta and Chitta land ownership records.',
 'பட்டா மற்றும் சிட்டா நில உரிமை விவரங்களைப் பார்க்க தமிழ்நாடு அரசின் அதிகாரப்பூர்வ இணையதளம்.',
 'GOVERNMENT', 'https://eservices.tn.gov.in/eservicesnew/index.html', 6, TRUE),
('view-fmb', 'View FMB', 'நில அளவை வரைபடம் (FMB) பார்க்க',
 'Official Tamil Nadu e-Services portal to view Field Measurement Book (FMB) sketches.',
 'நில அளவை வரைபடம் (FMB) பார்க்க தமிழ்நாடு அரசின் அதிகாரப்பூர்வ இணையதளம்.',
 'GOVERNMENT', 'https://eservices.tn.gov.in/eservicesnew/index.html', 7, TRUE),
('view-ec', 'View EC', 'வில்லங்கச் சான்றிதழ் (EC) பார்க்க',
 'Official Tamil Nadu Registration Department portal (TNREGINET) to view Encumbrance Certificate.',
 'வில்லங்கச் சான்றிதழ் (EC) பார்க்க தமிழ்நாடு பதிவுத்துறையின் அதிகாரப்பூர்வ இணையதளம்.',
 'GOVERNMENT', 'https://tnreginet.gov.in/portal/', 8, TRUE);

-- Budget options for BUY
INSERT INTO budget_options (transaction_type, minimum_amount, maximum_amount, label, tamil_label, display_order, active) VALUES
('BUY', 0, 500000, 'Below ₹5 lakhs', '₹5 லட்சத்திற்கு கீழ்', 1, TRUE),
('BUY', 500000, 1000000, '₹5–10 lakhs', '₹5–10 லட்சம்', 2, TRUE),
('BUY', 1000000, 2000000, '₹10–20 lakhs', '₹10–20 லட்சம்', 3, TRUE),
('BUY', 2000000, 3000000, '₹20–30 lakhs', '₹20–30 லட்சம்', 4, TRUE),
('BUY', 3000000, 5000000, '₹30–50 lakhs', '₹30–50 லட்சம்', 5, TRUE),
('BUY', 5000000, 10000000, '₹50 lakhs–₹1 crore', '₹50 லட்சம்–₹1 கோடி', 6, TRUE),
('BUY', 10000000, NULL, 'Above ₹1 crore', '₹1 கோடிக்கு மேல்', 7, TRUE),
('BUY', NULL, NULL, 'Flexible / Discuss with consultant', 'நெகிழ்வான பட்ஜெட் / ஆலோசகருடன் பேசவும்', 8, TRUE);

-- Budget options for RENT (monthly)
INSERT INTO budget_options (transaction_type, minimum_amount, maximum_amount, label, tamil_label, display_order, active) VALUES
('RENT', 0, 5000, 'Below ₹5,000 / month', 'மாதம் ₹5,000-க்கு கீழ்', 1, TRUE),
('RENT', 5000, 10000, '₹5,000–₹10,000 / month', 'மாதம் ₹5,000–₹10,000', 2, TRUE),
('RENT', 10000, 15000, '₹10,000–₹15,000 / month', 'மாதம் ₹10,000–₹15,000', 3, TRUE),
('RENT', 15000, 25000, '₹15,000–₹25,000 / month', 'மாதம் ₹15,000–₹25,000', 4, TRUE),
('RENT', 25000, NULL, 'Above ₹25,000 / month', 'மாதம் ₹25,000-க்கு மேல்', 5, TRUE),
('RENT', NULL, NULL, 'Flexible / Discuss with consultant', 'நெகிழ்வான பட்ஜெட் / ஆலோசகருடன் பேசவும்', 6, TRUE);

-- Budget options for LEASE
INSERT INTO budget_options (transaction_type, minimum_amount, maximum_amount, label, tamil_label, display_order, active) VALUES
('LEASE', 0, 300000, 'Below ₹3 lakhs', '₹3 லட்சத்திற்கு கீழ்', 1, TRUE),
('LEASE', 300000, 600000, '₹3–6 lakhs', '₹3–6 லட்சம்', 2, TRUE),
('LEASE', 600000, 1000000, '₹6–10 lakhs', '₹6–10 லட்சம்', 3, TRUE),
('LEASE', 1000000, NULL, 'Above ₹10 lakhs', '₹10 லட்சத்திற்கு மேல்', 4, TRUE),
('LEASE', NULL, NULL, 'Flexible / Discuss with consultant', 'நெகிழ்வான பட்ஜெட் / ஆலோசகருடன் பேசவும்', 5, TRUE);
