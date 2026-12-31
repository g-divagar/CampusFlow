
const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");

test("GET / should return the CampusFlow welcome message", async () => {
    const response = await request(app).get("/");

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Welcome to CampusFlow API!");
});

test("Student registration should reject a password shorter than 6 characters", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test Student",
            email: `short-${Date.now()}@test.com`,
            password: "123",
            role: "STUDENT"
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, "Password must be at least 6 characters");
});

test("Login should reject incorrect credentials", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "unknown-user@test.com",
            password: "wrongpassword"
        });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});
test("Student should be able to register and login successfully", async () => {
    const email = `student-${Date.now()}@test.com`;
    const password = "student123";

    const registerResponse = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Automated Test Student",
            email,
            password,
            role: "STUDENT"
        });

    assert.equal(registerResponse.status, 201);
    assert.equal(registerResponse.body.success, true);

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email,
            password
        });

    assert.equal(loginResponse.status, 200);
    assert.equal(loginResponse.body.success, true);
    assert.ok(loginResponse.body.token);
    assert.equal(loginResponse.body.user.role, "STUDENT");
});
test("Student should not be allowed to create an event", async () => {
    const email = `student-role-${Date.now()}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Role Test Student",
            email,
            password: "student123",
            role: "STUDENT"
        });

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email,
            password: "student123"
        });

    const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${loginResponse.body.token}`)
        .send({
            title: "Unauthorized Event",
            description: "This should not be created",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-02-15T09:00:00.000Z",
            capacity: 100
        });

    assert.equal(response.status, 403);
    assert.equal(response.body.success, false);
});

test("Organizer should be able to create an event", async () => {
    const email = `organizer-${Date.now()}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Automated Test Organizer",
            email,
            password: "organizer123",
            role: "ORGANIZER"
        });

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email,
            password: "organizer123"
        });

    const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${loginResponse.body.token}`)
        .send({
            title: "Automated Test Event",
            description: "Testing event creation through Supertest",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-02-15T09:00:00.000Z",
            capacity: 100
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
});

test("Published events should appear in the public event listing", async () => {
    const email = `organizer-publish-${Date.now()}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Publishing Test Organizer",
            email,
            password: "organizer123",
            role: "ORGANIZER"
        });

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email,
            password: "organizer123"
        });

    const token = loginResponse.body.token;

    const createResponse = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Public Discovery Test Event",
            description: "Testing public event discovery",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-03-15T09:00:00.000Z",
            capacity: 100
        });

    assert.equal(createResponse.status, 201);

    const eventId = createResponse.body.event.id;

    const publishResponse = await request(app)
        .patch(`/api/events/${eventId}/publish`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(publishResponse.status, 200);

    const listResponse = await request(app)
        .get("/api/events");

    assert.equal(listResponse.status, 200);

    const foundEvent = listResponse.body.events.some(
        event => event.id === eventId
    );

    assert.equal(foundEvent, true);
});

test("Student should be able to register for a published event", async () => {
    const suffix = Date.now();
    const organizerEmail = `organizer-register-${suffix}@test.com`;
    const studentEmail = `student-register-${suffix}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Registration Test Organizer",
            email: organizerEmail,
            password: "organizer123",
            role: "ORGANIZER"
        });

    const organizerLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: organizerEmail,
            password: "organizer123"
        });

    const eventResponse = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${organizerLogin.body.token}`)
        .send({
            title: "Student Registration Test",
            description: "Testing student registration",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-04-15T09:00:00.000Z",
            capacity: 100
        });

    assert.equal(eventResponse.status, 201);

    const eventId = eventResponse.body.event.id;

    await request(app)
        .patch(`/api/events/${eventId}/publish`)
        .set("Authorization", `Bearer ${organizerLogin.body.token}`);

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Registration Test Student",
            email: studentEmail,
            password: "student123",
            role: "STUDENT"
        });

    const studentLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: studentEmail,
            password: "student123"
        });

    const registrationResponse = await request(app)
        .post(`/api/registrations/${eventId}`)
        .set("Authorization", `Bearer ${studentLogin.body.token}`);

    assert.equal(registrationResponse.status, 201);
    assert.equal(registrationResponse.body.success, true);
});

test("Student should not be able to register twice for the same event", async () => {
    const suffix = Date.now();
    const organizerEmail = `organizer-duplicate-${suffix}@test.com`;
    const studentEmail = `student-duplicate-${suffix}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Duplicate Test Organizer",
            email: organizerEmail,
            password: "organizer123",
            role: "ORGANIZER"
        });

    const organizerLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: organizerEmail,
            password: "organizer123"
        });

    const eventResponse = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${organizerLogin.body.token}`)
        .send({
            title: "Duplicate Registration Test",
            description: "Testing duplicate prevention",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-05-15T09:00:00.000Z",
            capacity: 100
        });

    const eventId = eventResponse.body.event.id;

    await request(app)
        .patch(`/api/events/${eventId}/publish`)
        .set("Authorization", `Bearer ${organizerLogin.body.token}`);

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Duplicate Test Student",
            email: studentEmail,
            password: "student123",
            role: "STUDENT"
        });

    const studentLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: studentEmail,
            password: "student123"
        });

    const token = studentLogin.body.token;

    const firstRegistration = await request(app)
        .post(`/api/registrations/${eventId}`)
        .set("Authorization", `Bearer ${token}`);

    const secondRegistration = await request(app)
        .post(`/api/registrations/${eventId}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(firstRegistration.status, 201);
    assert.equal(secondRegistration.status, 409);
    assert.equal(secondRegistration.body.success, false);
});

test("Student should be able to save an event", async () => {
    const suffix = Date.now();
    const organizerEmail = `organizer-save-${suffix}@test.com`;
    const studentEmail = `student-save-${suffix}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Save Test Organizer",
            email: organizerEmail,
            password: "organizer123",
            role: "ORGANIZER"
        });

    const organizerLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: organizerEmail,
            password: "organizer123"
        });

    const eventResponse = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${organizerLogin.body.token}`)
        .send({
            title: "Save Event Test",
            description: "Testing saved events",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-06-15T09:00:00.000Z",
            capacity: 100
        });

    const eventId = eventResponse.body.event.id;
    await request(app)
    .patch(`/api/events/${eventId}/publish`)
    .set("Authorization", `Bearer ${organizerLogin.body.token}`);

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Save Test Student",
            email: studentEmail,
            password: "student123",
            role: "STUDENT"
        });

    const studentLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: studentEmail,
            password: "student123"
        });

    const response = await request(app)
        .post(`/api/saved/${eventId}`)
        .set("Authorization", `Bearer ${studentLogin.body.token}`);

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
});

test("Student should be able to view saved events", async () => {
    const suffix = Date.now();
    const organizerEmail = `organizer-list-${suffix}@test.com`;
    const studentEmail = `student-list-${suffix}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Saved List Organizer",
            email: organizerEmail,
            password: "organizer123",
            role: "ORGANIZER"
        });

    const organizerLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: organizerEmail,
            password: "organizer123"
        });

    const eventResponse = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${organizerLogin.body.token}`)
        .send({
            title: "Saved List Test Event",
            description: "Testing saved event retrieval",
            category: "Technical",
            venue: "VIT Vellore",
            date: "2027-07-15T09:00:00.000Z",
            capacity: 100
        });

    const eventId = eventResponse.body.event.id;
    await request(app)
    .patch(`/api/events/${eventId}/publish`)
    .set("Authorization", `Bearer ${organizerLogin.body.token}`);

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Saved List Student",
            email: studentEmail,
            password: "student123",
            role: "STUDENT"
        });

    const studentLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: studentEmail,
            password: "student123"
        });

    const token = studentLogin.body.token;

    await request(app)
        .post(`/api/saved/${eventId}`)
        .set("Authorization", `Bearer ${token}`);

    const response = await request(app)
        .get("/api/saved")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.count, 1);
});
