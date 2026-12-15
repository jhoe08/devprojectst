const express = require('express');
const DatabaseConnection = require('../admin/database/connection');
const Employees = require('../admin/database/Employees');
const employees = new Employees(DatabaseConnection);

const router = express.Router();

router.get('/employees', async (req, res) => {
    try {
        const { firstname, role, department } = req.query; // capture filters

        // Build a filter object dynamically
        const filters = {};
        if (firstname) filters.firstname = firstname;
        // if (role) filters.role = role;
        // if (department) filters.department = department;

        // Pass filters to your DB function
        const employeesList = await employees.getEmployees(filters);
        // Remove sensitive information before sending response
        const safeEmployees = employeesList.map(({ password, ...rest }) => rest);
        // Send the filtered and safe employee data as JSON response
        res.json(safeEmployees);
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ error: 'Failed to fetch employees' });
    }
});

router.get('/employees/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await employees.getEmployeeById(id);
        console.log({employee})
        if (employee[0]) {
            const { password, ...safeEmployee } = employee[0]; // Remove sensitive information  
            res.json(safeEmployee);
        } else {
            res.status(404).json({ error: 'Employee not found' });
        }
    } catch (error) {
        console.error('Error fetching employee:', error);
        res.status(500).json({ error: 'Failed to fetch employee' });
    }
});


module.exports = router;