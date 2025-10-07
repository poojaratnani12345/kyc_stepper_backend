const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// PostgreSQL Connection Pool
const pool = new Pool({
  user: process.env.PGUSER || 'sarvadhi',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'postgres',
  password: process.env.PGPASSWORD || 'root',
  port: process.env.PGPORT || 5432,
});

// Test DB connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) console.error('❌ Database connection failed:', err.stack);
  else console.log('✅ Connected to PostgreSQL database');
});

// Health check
app.get('/health', (req, res) => {
  res.send('✅ KYC Backend is running!');
});

// Map frontend camelCase keys directly to DB columns (same names in your table)
const mapToDBColumns = {
  userName: 'userName',
  password: 'password',
  confirmPassword: 'confirmPassword',
  email: 'email',
  primaryEmail: 'primaryEmail',
  secondaryEmail: 'secondaryEmail',
  contactNo: 'contactNo',
  mobileNo: 'mobileNo',
  primaryContact: 'primaryContact',
  phoneNo: 'phoneNo',
  faxNo: 'faxNo',
  birthDate: 'birthDate',
  registrationDate: 'registrationDate',
  companyName: 'companyName',
  company: 'company',
  department: 'department',
  role: 'role',
  businessType: 'businessType',
  category: 'category',
  type: 'type',
  unit: 'unit',
  termName: 'termName',
  terms: 'terms',
  dayTerms: 'dayTerms',
  creditLimit: 'creditLimit',
  memoLimit: 'memoLimit',
  remark: 'remark',
  gstNo: 'gstNo',
  aadatParty1: 'aadatParty1',
  aadatComm1: 'aadatComm1',
  broker1: 'broker1',
  brokerComm1: 'brokerComm1',
  salesPerson: 'salesPerson',
  assistantSalesPerson: 'assistantSalesPerson',
  area: 'area',
  city: 'city',
  state: 'state',
  country: 'country',
  countryCode: 'countryCode',
  zipCode: 'zipCode',
  street: 'street',
  building: 'building',
  landmark: 'landmark',
  location: 'location',
  extPercent: 'extPercent',
  rapPercent: 'rapPercent',
  extraDollar: 'extraDollar',
  belgiumDiscount: 'belgiumDiscount',
  hongKongDiscount: 'hongKongDiscount',
  mumbaiDiscount: 'mumbaiDiscount',
  newYorkDiscount: 'newYorkDiscount',
  isDefault: 'isDefault',
  isApiUser: 'isApiUser',
  active: 'active',
  lastSavedStep: 'lastSavedStep',
};


// // PUT /api/kyc/:id
// app.put('/api/kyc/:id', async (req, res) => {
//   console.log('PUT /api/kyc/:id hit with id=', req.params.id);
//   console.log('Body:', req.body);
  
//   const { id } = req.params;
//   const data = req.body;

//   try {
//     const fields = [];
//     const values = [];

//     // Map only the valid fields
//     let i = 1;
//     for (let key in data) {
//       if (data[key] !== undefined && mapToDBColumns[key]) {
//         fields.push(`${mapToDBColumns[key]}=$${i}`);
//         values.push(data[key]);
//         i++;
//       }
//     }

//     if (fields.length === 0) {
//       return res.status(400).json({ success: false, error: 'No valid fields provided for update' });
//     }

//     values.push(id); // last value is the ID
//     const query = `UPDATE kyc_stepper_demo_table SET ${fields.join(", ")} WHERE id=$${i} RETURNING *`;

//     const result = await pool.query(query, values);

//     if (result.rows.length === 0) {
//       return res.status(404).json({ success: false, error: 'KYC not found' });
//     }

//     res.json({ success: true, data: result.rows[0] });
//   } catch (err) {
//     console.error('❌ Error updating KYC data:', err.message);
//     res.status(500).json({ success: false, error: err.message });
//   }
// });



// POST /api/kyc
app.post('/api/kyc', async (req, res) => {
  console.log("🔥 POST hit with body    ---------------------------------:", req.body);
 
  const data = req.body;
  const fields = [];
  const values = [];
  console.log("data.username:",data.userName)
  console.log("data.email:",data.email)
  console.log("data.registrationdatr:",data.registrationDate)

  // Inside POST /api/kyc and PUT /api/kyc/:id and /api/kyc/step/:stepName

if (data.registrationDate) {
  const localDate = new Date(data.registrationDate); // e.g., "2025-09-22"
  const utcMidnight = new Date(Date.UTC(
    localDate.getUTCFullYear(),
    localDate.getUTCMonth(),
    localDate.getUTCDate()
  ));
  data.registrationDate = utcMidnight.toISOString(); // "2025-09-22T00:00:00.000Z"
}

  if (!data.userName || !data.email) {
    return res.json({ success: false, error: "Invalid data:::::::::::::::::::::::::::::::::" });
  }
  for (let key in data) {
    if (data[key] !== undefined && mapToDBColumns[key]) {
      fields.push(mapToDBColumns[key]);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) {
    return res.status(400).json({ success: false, error: 'No valid fields provided' });
  }

  const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");

  try {

    const result = await pool.query(
      `INSERT INTO kyc_stepper_demo_table (${fields.join(", ")}) VALUES (${placeholders}) RETURNING *`,
      values
    );
    console.log("result.rows[0].registrationDate:", result.rows[0].registrationdate);
    console.log("result:",result)
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('❌ Error inserting KYC data:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/kyc
app.get('/api/kyc', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM kyc_stepper_demo_table ORDER BY id DESC');
     // 👇 Normalize all date fields for every record
     const normalizedRows = result.rows.map(row => {
      if (row.birthDate) {
        const d = new Date(row.birthDate);
        row.birthDate = d.toISOString().split('T')[0];
      }
      if (row.registrationDate) {
        const d = new Date(row.registrationDate);
        row.registrationDate = d.toISOString().split('T')[0];
      }
      return row;
    });

    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    console.error('❌ Error fetching KYC data:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});


// PUT /api/kyc/:id
app.put('/api/kyc/:id', async (req, res) => {
  console.log('PUT /api/kyc/:id hit with id=', req.params.id);
  console.log('Body:', req.body);

  const { id } = req.params;
  const data = req.body;

  try {
    const fields = [];
    const values = [];

    // Inside POST /api/kyc and PUT /api/kyc/:id and /api/kyc/step/:stepName

if (data.registrationDate) {
  const localDate = new Date(data.registrationDate); // e.g., "2025-09-22"
  const utcMidnight = new Date(Date.UTC(
    localDate.getUTCFullYear(),
    localDate.getUTCMonth(),
    localDate.getUTCDate()
  ));
  data.registrationDate = utcMidnight.toISOString(); // "2025-09-22T00:00:00.000Z"
}


    // Map only the valid fields
    let i = 1;
    for (let key in data) {
      if (data[key] !== undefined && mapToDBColumns[key]) {
        fields.push(`${mapToDBColumns[key]}=$${i}`);
        values.push(data[key]);
        i++;
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, error: 'No valid fields provided for update' });
    }

    values.push(id); // last value is the ID
    const query = `UPDATE kyc_stepper_demo_table SET ${fields.join(", ")} WHERE id=$${i} RETURNING *`;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'KYC not found' });
    }

     // 👇 Convert date fields back to YYYY-MM-DD
     let record = result.rows[0];
     if (record.birthDate) {
       const d = new Date(record.birthDate);
       record.birthDate = d.toISOString().split('T')[0];
     }
     if (record.registrationDate) {
       const d = new Date(record.registrationDate);
       record.registrationDate = d.toISOString().split('T')[0];
     }
 
     res.json({ success: true, data: record });
  } catch (err) {
    console.error('❌ Error updating KYC data:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});




// GET /api/kyc/:id
app.get('/api/kyc/:id', async (req, res) => {
  const { id } = req.params;
// After fetching from DB

  try {
    const result = await pool.query(
      'SELECT * FROM kyc_stepper_demo_table WHERE id=$1',
      [id]
    );
    console.log("result:",result)
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'KYC not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('❌ Error fetching KYC by ID:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});





// POST /api/kyc/step/:stepName — Save partial step data
app.post('/api/kyc/step/:stepName', async (req, res) => {
  const { stepName } = req.params;
  const data = req.body;

  // Optional: Validate stepName
  const validSteps = ['basicDetails', 'termsDetails', 'userDetails', 'addressDetails'];
  if (!validSteps.includes(stepName)) {
    return res.status(400).json({ success: false, error: 'Invalid step name' });
  }

  try {
    let result;

    if (data.id) {
      // ✅ Update existing record
      const fields = [];
      const values = [];
      let i = 1;

      for (let key in data) {
        if (data[key] !== undefined && key !== 'id' && mapToDBColumns[key]) {
          fields.push(`${mapToDBColumns[key]}=$${i}`);
          values.push(data[key]);
          i++;
        }
      }

      if (fields.length === 0) {
        return res.status(400).json({ success: false, error: 'No fields to update' });
      }

      values.push(data.id); // WHERE id = $n
      const query = `UPDATE kyc_stepper_demo_table SET ${fields.join(", ")} WHERE id=$${i} RETURNING *`;

      result = await pool.query(query, values);

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'KYC record not found' });
      }

    } else {
      // ✅ Insert new record (first time saving any step)
      const fields = [];
      const values = [];

      for (let key in data) {
        if (data[key] !== undefined && key !== 'id' && mapToDBColumns[key]) {
          fields.push(mapToDBColumns[key]);
          values.push(data[key]);
        }
      }

      if (fields.length === 0) {
        return res.status(400).json({ success: false, error: 'No fields to insert' });
      }

      const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");
      const query = `INSERT INTO kyc_stepper_demo_table (${fields.join(", ")}) VALUES (${placeholders}) RETURNING *`;

      result = await pool.query(query, values);
    }

    const savedRecord = result.rows[0];

    // ✅ Return success + saved record (with ID for next steps)
    res.status(200).json({
      success: true,
      message: `${stepName} saved successfully`,
      data: savedRecord,
      step: stepName,
    });

  } catch (err) {
    console.error(`❌ Error saving ${stepName}:`, err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});




// GET /api/kyc/progress/:id — Get saved steps and last step
app.get('/api/kyc/progress/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT lastSavedStep FROM kyc_stepper_demo_table WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const { lastSavedStep } = result.rows[0];

    // You can also check which fields are filled to infer step progress
    res.json({
      success: true,
      lastStep: lastSavedStep,
      steps: {
        basic: !!lastSavedStep, // basic is always first
        terms: ['termsDetails', 'userDetails', 'addressDetails'].includes(lastSavedStep),
        user: ['userDetails', 'addressDetails'].includes(lastSavedStep),
        address: lastSavedStep === 'addressDetails',
      },
    });

  } catch (err) {
    console.error('❌ Error fetching progress:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
