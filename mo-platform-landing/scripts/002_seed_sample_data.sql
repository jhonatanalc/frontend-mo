-- Insert sample submissions
INSERT INTO submissions (
    title, broker_name, broker_email, line_of_business, 
    premium_amount, status, priority, risk_rating, 
    extracted_data, assigned_to, due_date
) VALUES
(
    'Commercial Property - Downtown Office Complex',
    'Michael Johnson',
    'mjohnson@brokers.com',
    'Property',
    2500000.00,
    'pending',
    'high',
    'medium',
    '{"property_type": "Commercial Office", "location": "Downtown", "year_built": 1995, "square_footage": 150000, "sprinkler_system": true, "claims_history": [{"date": "2022-03-15", "amount": 45000, "type": "Water Damage"}]}',
    1,
    CURRENT_TIMESTAMP + INTERVAL '3 days'
),
(
    'Marine Cargo - Electronics Shipment',
    'Sarah Wilson',
    'swilson@maritime.com',
    'Marine',
    750000.00,
    'in_review',
    'medium',
    'low',
    '{"cargo_type": "Electronics", "route": "Shanghai to Los Angeles", "vessel_type": "Container Ship", "transit_time": "14 days", "packaging": "Standard Container"}',
    2,
    CURRENT_TIMESTAMP + INTERVAL '5 days'
),
(
    'Liability Coverage - Manufacturing Plant',
    'Robert Chen',
    'rchen@industrial.com',
    'Liability',
    1200000.00,
    'quoted',
    'high',
    'high',
    '{"industry": "Manufacturing", "employees": 250, "annual_revenue": 50000000, "safety_record": "Good", "previous_claims": 2}',
    1,
    CURRENT_TIMESTAMP + INTERVAL '1 day'
);

-- Insert sample communications
INSERT INTO communications (submission_id, type, from_email, to_email, subject, content) VALUES
(1, 'email', 'mjohnson@brokers.com', 'john.doe@mga.com', 'Re: Commercial Property Quote Request', 'Please find attached the updated building inspection report and loss runs for the downtown office complex.'),
(2, 'system', NULL, NULL, 'AI Analysis Complete', 'Document analysis completed. Risk assessment: LOW. Recommended premium adjustment: +5%'),
(3, 'email', 'john.doe@mga.com', 'rchen@industrial.com', 'Quote Ready - Manufacturing Plant Liability', 'Thank you for your submission. We are pleased to provide the attached quote for your manufacturing plant liability coverage.');
