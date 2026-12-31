
const express = require("express");
const { getDb } = require("../prisma");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Save an event
router.post(
    "/:eventId",
    authenticateToken,
    requireRole("STUDENT"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.eventId);

            const event = await db.orm.Event
                .where({ id: eventId, status: "PUBLISHED" })
                .first();

            if (!event) {
                return res.status(404).json({
                    success: false,
                    message: "Published event not found"
                });
            }

            const existing = await db.orm.SavedEvent
                .where({
                    studentId: req.user.id,
                    eventId
                })
                .first();

            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Event already saved"
                });
            }

            const saved = await db.orm.SavedEvent.create({
                studentId: req.user.id,
                eventId
            });

            res.status(201).json({
                success: true,
                message: "Event saved successfully",
                saved
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not save event"
            });
        }
    }
);

// View saved events
router.get(
    "/",
    authenticateToken,
    requireRole("STUDENT"),
    async (req, res) => {
        try {
            const db = await getDb();

            const savedEvents = await db.orm.SavedEvent
                .where({ studentId: req.user.id })
                .all();

            res.json({
                success: true,
                count: savedEvents.length,
                savedEvents
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not fetch saved events"
            });
        }
    }
);

// Remove saved event
router.delete(
    "/:eventId",
    authenticateToken,
    requireRole("STUDENT"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.eventId);

            const saved = await db.orm.SavedEvent
                .where({
                    studentId: req.user.id,
                    eventId
                })
                .first();

            if (!saved) {
                return res.status(404).json({
                    success: false,
                    message: "Saved event not found"
                });
            }

            await db.orm.SavedEvent
                .where({ id: saved.id })
                .deleteFirst();

            res.json({
                success: true,
                message: "Event removed from saved list"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not remove saved event"
            });
        }
    }
);

module.exports = router;
