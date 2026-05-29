const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'leads.json');

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));

// Helper function to read leads from our JSON file database
function readLeads() {
    if (!fs.existsSync(DATA_FILE)) {
        // If file doesn't exist, start with some dummy sample data
        const initialData = [
            { id: 1, name: "Rahul Kumar", email: "rahul@example.com", source: "Website Contact", status: "new", notes: "Interested in web services." }
        ];
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        return initialData;
    }
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
}

// Helper function to save leads back to our JSON file database
function writeLeads(leads) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2));
}

// 1. GET ROUTE: Display all leads on the dashboard
app.get('/', (req, res) => {
    const leads = readLeads();
    res.render('index', { leads });
});

// 2. POST ROUTE: Add a new client lead (Create operation)
app.post('/add-lead', (req, res) => {
    const leads = readLeads();
    const newLead = {
        id: Date.now(), // Generate a unique ID using timestamp
        name: req.body.name,
        email: req.body.email,
        source: req.body.source,
        status: "new", // default status
        notes: req.body.notes || ""
    };
    leads.push(newLead);
    writeLeads(leads);
    res.redirect('/');
});

// 3. POST ROUTE: Update lead status or notes (Update operation)
app.post('/update-lead/:id', (req, res) => {
    const leads = readLeads();
    const leadId = parseInt(req.params.id);
    const index = leads.findIndex(l => l.id === leadId);

    if (index !== -1) {
        leads[index].status = req.body.status;
        leads[index].notes = req.body.notes;
        writeLeads(leads);
    }
    res.redirect('/');
});

app.listen(PORT, () => {
    console.log(`CRM Server running smoothly at http://localhost:${PORT}`);
});
