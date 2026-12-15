const express = require('express');
const DatabaseConnection = require('../admin/database/connection');
const Notifications = require('../admin/database/Notifications');
const notificationsService = new Notifications(DatabaseConnection);

const router = express.Router();

router.get('/notifications', async (req, res) => {
    try {
        const notifications = await notificationsService.getAll();
        // Send the filtered and safe employee data as JSON response
        res.json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
});

router.get('/notifications/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await notificationsService.getById(id);
        console.log({notification})
        if (notification.length > 0) {
            res.json(notification[0]);
        } else {
            res.status(404).json({ error: 'Notification not found' });
        }
    } catch (error) {
        console.error('Error fetching notification:', error);
        res.status(500).json({ error: 'Failed to fetch notification' });
    }
});


module.exports = router;