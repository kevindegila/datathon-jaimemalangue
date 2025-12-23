#!/usr/bin/env python3
"""
Process audio recording data from Excel and generate JSON for web visualization.
Converts CAT (Central African Time, UTC+2) to Bénin Time (WAT, UTC+1).

Column definitions:
- is_processed: True if file has been reviewed (approved or rejected)
- is_approved: True if audio was approved by validators
- is_rejected: True if rejected (either auto-rejected OR rejected by validators)
- is_auto_rejected: True if auto-rejected by platform

Derived:
- rejected_by_validator: is_rejected=True AND is_auto_rejected=False
"""

import pandas as pd
import json
from datetime import datetime, timedelta

# Read Excel file, skip header rows (new file with better naming)
df = pd.read_excel('Audios-Dec20-22-CAT (2).xlsx', skiprows=5, header=None)
df.columns = ['user_id', 'username', 'phone', 'created_at', 
              'is_processed', 'is_approved', 'is_rejected', 'is_auto_rejected']

# Convert created_at to datetime
df['created_at'] = pd.to_datetime(df['created_at'])

# Convert CAT (UTC+2) to Bénin Time (UTC+1) by subtracting 1 hour
df['created_at_benin'] = df['created_at'] - timedelta(hours=1)

# Derive "rejected by validator" column
df['rejected_by_validator'] = (df['is_rejected'] == True) & (df['is_auto_rejected'] == False)

# Sort by timestamp to process chronologically
df = df.sort_values('created_at').reset_index(drop=True)

# Process each user to find when they reached 720 approved recordings
users_720 = []

for user_id in df['user_id'].unique():
    user_df = df[df['user_id'] == user_id].copy()
    username = user_df['username'].iloc[0]
    
    # Calculate running counts
    approved_count = 0
    rejected_by_validator_count = 0
    auto_rejected_count = 0
    
    reached_720 = False
    timestamp_720 = None
    approved_at_720 = 0
    rejected_by_validator_at_720 = 0
    auto_rejected_at_720 = 0
    total_rejected_at_720 = 0
    
    for idx, row in user_df.iterrows():
        # Count auto-rejected
        if row['is_auto_rejected'] == True:
            auto_rejected_count += 1
        # Count approved
        elif row['is_approved'] == True:
            approved_count += 1
        # Count rejected by validator (is_rejected=True but is_auto_rejected=False)
        elif row['is_rejected'] == True and row['is_auto_rejected'] == False:
            rejected_by_validator_count += 1
        
        # Check if just hit 720 approved
        if approved_count == 720 and not reached_720:
            reached_720 = True
            timestamp_720 = row['created_at_benin']
            approved_at_720 = approved_count
            rejected_by_validator_at_720 = rejected_by_validator_count
            auto_rejected_at_720 = auto_rejected_count
            total_rejected_at_720 = rejected_by_validator_count + auto_rejected_count
    
    if reached_720:
        users_720.append({
            'user_id': user_id,
            'username': username,
            'timestamp_720': timestamp_720.strftime('%Y-%m-%d %H:%M:%S'),
            'approved_at_720': approved_at_720,
            'rejected_by_validator_at_720': rejected_by_validator_at_720,
            'auto_rejected_at_720': auto_rejected_at_720,
            'total_rejected_at_720': total_rejected_at_720,
            'final_approved': int(user_df['is_approved'].sum()),
            'final_total': len(user_df)
        })

# Sort by total_rejected_at_720 descending
users_720.sort(key=lambda x: x['total_rejected_at_720'], reverse=True)

# Save to JSON
with open('data.json', 'w', encoding='utf-8') as f:
    json.dump({
        'users_720': users_720,
        'total_users': len(users_720),
        'generated_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }, f, indent=2, ensure_ascii=False)

print(f"Generated data.json with {len(users_720)} users who reached 720 approved recordings")

# Generate complete user stats for dashboard
all_user_stats = []
for user_id in df['user_id'].unique():
    user_df = df[df['user_id'] == user_id]
    username = user_df['username'].iloc[0]
    
    total = len(user_df)
    approved = int(user_df['is_approved'].sum())
    auto_rejected = int(user_df['is_auto_rejected'].sum())
    rejected_by_validator = int(user_df['rejected_by_validator'].sum())
    total_rejected = rejected_by_validator + auto_rejected
    processed = int(user_df['is_processed'].sum())
    remaining = total - processed  # Files not yet processed
    
    all_user_stats.append({
        'user_id': user_id,
        'username': username,
        'total': total,
        'approved': approved,
        'rejected_by_validator': rejected_by_validator,
        'auto_rejected': auto_rejected,
        'total_rejected': total_rejected,
        'processed': processed,
        'remaining': remaining,
        'reached_720': approved >= 720
    })

# Sort by approved count descending
all_user_stats.sort(key=lambda x: x['approved'], reverse=True)

# Calculate totals
total_recordings = len(df)
total_processed = int(df['is_processed'].sum())
total_remaining = total_recordings - total_processed

with open('all_users.json', 'w', encoding='utf-8') as f:
    json.dump({
        'users': all_user_stats,
        'total_users': len(all_user_stats),
        'total_recordings': total_recordings,
        'total_processed': total_processed,
        'total_remaining': total_remaining,
        'generated_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }, f, indent=2, ensure_ascii=False)

print(f"Generated all_users.json with {len(all_user_stats)} total users")
print(f"Total recordings: {total_recordings}, Processed: {total_processed}, Remaining: {total_remaining}")
