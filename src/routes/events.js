
const express = require("express");
const { getDb } = require("../prisma");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Create event (Organizer only)
router.post(
    "/",
    authenticateToken,
    requireRole("ORGANIZER"),
    async (req, res) => {
        try {
            const db = await getDb();

            const {
                title,
                description,
                category,
                venue,
                date,
                capacity
            } = req.body;
            // Validate required fields
            if (
                typeof title !== "string" || !title.trim() ||
                typeof description !== "string" || !description.trim() ||
                typeof category !== "string" || !category.trim() ||
                typeof venue !== "string" || !venue.trim() ||
                date === undefined ||
date === null ||
date === "" ||
                capacity === undefined ||
                capacity === null
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All event fields are required"
                });
            }

            const parsedDate = new Date(date);
            const parsedCapacity = Number(capacity);

            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event date"
                });
            }

            if (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Capacity must be a positive integer"
                });
            }

            const event = await db.orm.Event.create({
                title: title.trim(),
                description: description.trim(),
                category: category.trim(),
                venue: venue.trim(),
                date: parsedDate,
                capacity: parsedCapacity,
                status: "DRAFT",
                organizerId: req.user.id
            });

            res.status(201).json({
                success: true,
                message: "Event created successfully",
                event
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not create event"
            });
        }
    }
);

// Browse published events
router.get("/", async (req, res) => {
    try {
        const db = await getDb();

        const events = await db.orm.Event
            .where({ status: "PUBLISHED" })
            .all();

        res.json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Could not fetch events"
        });
    }
});

// Edit an event (Organizer only)
router.patch(
    "/:id",
    authenticateToken,
    requireRole("ORGANIZER"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.id);

            if (!Number.isInteger(eventId) || eventId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
            }

            const event = await db.orm.Event
                .where({ id: eventId })
                .first();

            if (!event) {
                return res.status(404).json({
                    success: false,
                    message: "Event not found"
                });
            }

            if (event.organizerId !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not own this event"
                });
            }

            const {
                title,
                description,
                category,
                venue,
                date,
                capacity
            } = req.body;

            const updates = {};

            // Validate text fields
            const textFields = {
                title,
                description,
                category,
                venue
            };

            for (const [field, value] of Object.entries(textFields)) {
                if (value !== undefined) {
                    if (typeof value !== "string" || !value.trim()) {
                        return res.status(400).json({
                            success: false,
                            message: `${field} cannot be empty`
                        });
                    }

                    updates[field] = value.trim();
                }
            }

            // Validate date
            if (date !== undefined) {
                const parsedDate = new Date(date);

                if (Number.isNaN(parsedDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid event date"
                    });
                }

                updates.date = parsedDate;
            }

            // Validate capacity
            if (capacity !== undefined) {
                const parsedCapacity = Number(capacity);

                if (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Capacity must be a positive integer"
                    });
                }

                const registrations = await db.orm.Registration
                    .where({
                        eventId,
                        status: "REGISTERED"
                    })
                    .all();

                if (parsedCapacity < registrations.length) {
                    return res.status(400).json({
                        success: false,
                        message: `Capacity cannot be lower than ${registrations.length} active registrations`
                    });
                }

                updates.capacity = parsedCapacity;
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Provide at least one field to update"
                });
            }

            await db.orm.Event
                .where({ id: eventId })
                .updateFirst(updates);

            res.json({
                success: true,
                message: "Event updated successfully"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not update event"
            });
        }
    }
);

// Publish an event (Organizer only)
router.patch(
    "/:id/publish",
    authenticateToken,
    requireRole("ORGANIZER"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.id);

            if (!Number.isInteger(eventId) || eventId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
            }

            const event = await db.orm.Event
                .where({ id: eventId })
                .first();

            if (!event) {
                return res.status(404).json({
                    success: false,
                    message: "Event not found"
                });
            }

            if (event.organizerId !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not own this event"
                });
            }

            await db.orm.Event
                .where({ id: eventId })
                .updateFirst({ status: "PUBLISHED" });

            res.json({
                success: true,
                message: "Event published successfully"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not publish event"
            });
        }
    }
);

// View participants of an event (Organizer only)
router.get(
    "/:id/participants",
    authenticateToken,
    requireRole("ORGANIZER"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.id);

            if (!Number.isInteger(eventId) || eventId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
            }

            const event = await db.orm.Event
                .where({ id: eventId })
                .first();

            if (!event) {
                return res.status(404).json({
                    success: false,
                    message: "Event not found"
                });
            }

            if (event.organizerId !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not own this event"
                });
            }

            const participants = await db.orm.Registration
                .where({
                    eventId,
                    status: "REGISTERED"
                })
                .include("student")
                .all();

            // Exclude password hashes from participant data
            const safeParticipants = participants.map(
                ({ student, ...registration }) => ({
                    ...registration,
                    student: student ? {
                        id: student.id,
                        name: student.name,
                        email: student.email,
                        role: student.role
                    } : null
                })
            );

            res.json({
                success: true,
                count: safeParticipants.length,
                participants: safeParticipants
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not fetch participants"
            });
        }
    }
);

// Delete an event (Organizer only)
router.delete(
    "/:id",
    authenticateToken,
    requireRole("ORGANIZER"),
    async (req, res) => {
        try {
            const db = await getDb();
            const eventId = Number(req.params.id);

            if (!Number.isInteger(eventId) || eventId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
            }

            const event = await db.orm.Event
                .where({ id: eventId })
                .first();

            if (!event) {
                return res.status(404).json({
                    success: false,
                    message: "Event not found"
                });
            }

            if (event.organizerId !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not own this event"
                });
            }

            // Prevent deletion if registrations or saved events exist
            const registrations = await db.orm.Registration
                .where({ eventId })
                .all();

            const savedEvents = await db.orm.SavedEvent
                .where({ eventId })
                .all();

            if (registrations.length > 0 || savedEvents.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Cannot delete an event with registrations or saved records"
                });
            }

            await db.orm.Event
                .where({ id: eventId })
                .deleteFirst();

            res.json({
                success: true,
                message: "Event deleted successfully"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Could not delete event"
            });
        }
    }
);

module.exports = router;
