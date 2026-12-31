
const express = require("express");
const { getDb } = require("../prisma");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Register for an event (Student only)
router.post(
    "/:eventId",
    authenticateToken,
    requireRole("STUDENT"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.eventId);

            if (!Number.isInteger(eventId) || eventId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
            }

            const event = await db.orm.Event
                .where({ id: eventId })
                .first();

            if (!event || event.status !== "PUBLISHED") {
                return res.status(404).json({
                    success: false,
                    message: "Published event not found"
                });
            }

            const existing = await db.orm.Registration
                .where({
                    studentId: req.user.id,
                    eventId
                })
                .first();

            if (existing && existing.status === "REGISTERED") {
    return res.status(409).json({
        success: false,
        message: "Already registered for this event"
    });
}

            const registrations = await db.orm.Registration
                .where({
                    eventId,
                    status: "REGISTERED"
                })
                .all();

            if (registrations.length >= event.capacity) {
                return res.status(400).json({
                    success: false,
                    message: "Event is full"
                });
            }

            let registration;

if (existing) {
    // Reactivate previously cancelled registration
    registration = await db.orm.Registration
        .where({ id: existing.id })
        .updateFirst({ status: "REGISTERED" });
} else {
    registration = await db.orm.Registration.create({
        studentId: req.user.id,
        eventId,
        status: "REGISTERED"
    });
}

            res.status(201).json({
                success: true,
                message: "Event registration successful",
                registration
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not register for event"
            });
        }
    }
);

// View my registrations
router.get(
    "/my",
    authenticateToken,
    requireRole("STUDENT"),
    async (req, res) => {
        try {
            const db = await getDb();

            const registrations = await db.orm.Registration
                .where({ studentId: req.user.id })
                .all();

            res.json({
                success: true,
                count: registrations.length,
                registrations
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not fetch registrations"
            });
        }
    }
);

// Cancel registration
router.patch(
    "/:eventId/cancel",
    authenticateToken,
    requireRole("STUDENT"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.eventId);

            const registration = await db.orm.Registration
                .where({
                    studentId: req.user.id,
                    eventId,
                    status: "REGISTERED"
                })
                .first();

            if (!registration) {
                return res.status(404).json({
                    success: false,
                    message: "Active registration not found"
                });
            }

            await db.orm.Registration
                .where({ id: registration.id })
                .updateFirst({ status: "CANCELLED" });

            res.json({
                success: true,
                message: "Registration cancelled successfully"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not cancel registration"
            });
        }
    }
);

module.exports = router;
