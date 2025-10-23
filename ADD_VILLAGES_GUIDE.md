# How to Add Villages and Manage Assignment Status

## 📝 Overview
This guide explains how to add all 115 villages to your database and how the assignment status (0 and 1) works.

---

## 🏘️ Step 1: Add All Villages

### Run the Script
```bash
cd village-assign-api
npm run add:villages
```

### What This Does
- Adds all 115 villages to the `village` table
- Each village gets:
  - `village_id`: Auto-generated from village name (e.g., "Ambivali" → "Ambivali")
  - `village_name`: The full village name
  - `villages_is_assigned`: Default value of `0` (not assigned)

### Expected Output
```
🏘️  Adding villages to database...

✅ Connected to MySQL

✅ Added: Ambivali (Ambivali)
✅ Added: Vadapoli (Vadapoli)
✅ Added: Amgaon (Amgaon)
...

📊 Summary:
   ✅ Added: 115 villages
   ⏭️  Skipped: 0 villages
   📝 Total in list: 115 villages
   💾 Total in database: 115 villages

✅ Done! Villages have been added successfully.
```

---

## 🔄 Step 2: Understanding Assignment Status

### Status Values
- **`0`** = Village is **NOT assigned** (available for assignment)
- **`1`** = Village **IS assigned** (has active tasks)

### How Status Changes Automatically

#### When You Assign a Task
1. Go to "Assign Task" page
2. Select one or more villages
3. Select an employee and enter task title
4. Click "Create"
5. ✅ **Status automatically changes to `1`** for selected villages

#### When You Complete/Cancel a Task
1. When you update a task status to "completed" or "cancelled"
2. System checks if the village has any other active tasks
3. If NO active tasks remain → **Status automatically changes back to `0`**
4. If there ARE active tasks → Status remains `1`

---

## 🎨 Visual Indicators in UI

### In the Village Dropdown
When you open the village selector on the Assign Task page, you'll see:

```
☐ Ambivali
☐ Vadapoli  ✓ Assigned
☐ Amgaon
☐ Kumdal    ✓ Assigned
```

Villages marked with "✓ Assigned" have `villages_is_assigned = 1`

This helps you see which villages already have tasks assigned!

---

## 🛠️ Manual Status Management

### API Endpoints for Manual Control

#### 1. Update Single Village Status
```bash
# Set village as assigned
curl -X PATCH http://localhost:5000/api/villages/Ambivali/status \
  -H "Content-Type: application/json" \
  -d '{"status": 1}'

# Set village as not assigned
curl -X PATCH http://localhost:5000/api/villages/Ambivali/status \
  -H "Content-Type: application/json" \
  -d '{"status": 0}'
```

#### 2. Refresh All Village Statuses
This recalculates all village statuses based on active tasks:
```bash
curl -X POST http://localhost:5000/api/villages/refresh-status
```

What this does:
1. Sets ALL villages to `0` (not assigned)
2. Checks every village for active tasks
3. Sets to `1` if village has tasks with status NOT "completed" or "cancelled"

---

## 📊 Checking Status in Database

### View All Villages with Status
```sql
SELECT 
  village_id,
  village_name,
  villages_is_assigned,
  CASE 
    WHEN villages_is_assigned = 1 THEN 'Assigned'
    ELSE 'Not Assigned'
  END as status_text
FROM village
ORDER BY village_name;
```

### View Assigned Villages Only
```sql
SELECT village_id, village_name
FROM village
WHERE villages_is_assigned = 1;
```

### View Available Villages Only
```sql
SELECT village_id, village_name
FROM village
WHERE villages_is_assigned = 0;
```

### Count by Status
```sql
SELECT 
  villages_is_assigned as status,
  COUNT(*) as count,
  CASE 
    WHEN villages_is_assigned = 1 THEN 'Assigned'
    ELSE 'Available'
  END as status_name
FROM village
GROUP BY villages_is_assigned;
```

---

## 🔍 Complete Workflow Example

### Scenario: Assign Task to Multiple Villages

#### Step 1: Check Available Villages
```sql
SELECT village_name, villages_is_assigned 
FROM village 
WHERE villages_is_assigned = 0 
LIMIT 5;
```

Result:
```
Ambivali    | 0
Vadapoli    | 0
Amgaon      | 0
Kumdal      | 0
Pole        | 0
```

#### Step 2: Assign Task via UI
1. Open "Assign Task" page
2. Title: "Georeference Survey"
3. Villages: Select "Ambivali", "Vadapoli", "Amgaon"
4. Assignee: Select "John Doe"
5. Click "Create"

#### Step 3: Verify Status Changed
```sql
SELECT village_name, villages_is_assigned 
FROM village 
WHERE village_id IN ('Ambivali', 'Vadapoli', 'Amgaon');
```

Result:
```
Ambivali    | 1  ← Changed!
Vadapoli    | 1  ← Changed!
Amgaon      | 1  ← Changed!
```

#### Step 4: View Task Assignments
```sql
SELECT 
  va.title,
  v.village_name,
  e.emp_name,
  va.status,
  va.assign_date
FROM village_assign va
JOIN village v ON va.village_id = v.village_id
JOIN employee e ON va.emp_id = e.emp_id
WHERE v.village_id IN ('Ambivali', 'Vadapoli', 'Amgaon');
```

Result:
```
Georeference Survey | Ambivali | John Doe | pending | 2025-10-17
Georeference Survey | Vadapoli | John Doe | pending | 2025-10-17
Georeference Survey | Amgaon   | John Doe | pending | 2025-10-17
```

#### Step 5: Complete a Task
Update task status to "completed":
```bash
curl -X PATCH http://localhost:5000/api/tasks/1/status \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

#### Step 6: Check Status
```sql
SELECT village_name, villages_is_assigned 
FROM village 
WHERE village_id = 'Ambivali';
```

Result:
```
Ambivali    | 0  ← Changed back to 0!
```

Because the task for Ambivali is now completed, and there are no other active tasks for that village.

---

## 🎯 Business Logic Summary

### Status = 1 (Assigned) When:
- ✅ At least one task exists for the village
- ✅ Task status is "pending" or "in_progress" or any status OTHER than "completed"/"cancelled"

### Status = 0 (Not Assigned) When:
- ✅ No tasks exist for the village
- ✅ All tasks for the village are "completed" or "cancelled"

### Automatic Updates Happen:
1. **Creating a task** → Sets village(s) to `1`
2. **Updating task to completed/cancelled** → Checks and potentially sets village back to `0`
3. **Refresh endpoint** → Recalculates all statuses based on current tasks

---

## 🐛 Troubleshooting

### Villages Not Showing as Assigned in UI
**Solution:** Make sure the API is returning `isAssigned` field:
```bash
curl http://localhost:5000/api/villages | json_pp
```

Look for:
```json
[
  {
    "id": "Ambivali",
    "name": "Ambivali",
    "isAssigned": 0
  }
]
```

### Status Not Updating After Task Assignment
**Solution:** Check if task was created successfully:
```sql
SELECT * FROM village_assign ORDER BY created_at DESC LIMIT 1;
```

Then manually refresh:
```bash
curl -X POST http://localhost:5000/api/villages/refresh-status
```

### Duplicate Villages Error
If you see "ER_DUP_ENTRY" errors, the villages already exist. This is normal on re-runs.

---

## 📝 Complete Village List (115 Villages)

Your database now includes:
1. Ambivali
2. Vadapoli
3. Amgaon
4. Kumdal
5. Pole
... (and 110 more - see full list in add-villages.js)

All villages start with `villages_is_assigned = 0` and will automatically update to `1` when you assign tasks to them through the UI!

---

## 🚀 Next Steps

1. ✅ Run `npm run add:villages` to add all villages
2. ✅ Restart your API server: `npm start`
3. ✅ Refresh your frontend
4. ✅ Go to "Assign Task" page
5. ✅ You'll now see all 115 villages in the dropdown!
6. ✅ Assign some tasks and watch the status change automatically!

The status indicator "✓ Assigned" will appear next to villages that have active tasks.


