import { ApiError } from "./lib/errors.js";

async function request(method, path, body) {
    const options = {
        method,
        headers: {}
    };

    // Add JSON headers and body only when a body exists
    if (body) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }

    // 1. Send the network request
    let response;

    try {
        response = await fetch(path, options);
    } catch (error) {
        throw new ApiError(
            0,
            "network",
            "Network error. Please try again.",
            null
        );
    }

    // 2. Handle responses without a body
    if (response.status === 204) {
        return null;
    }

    // 3. Parse the response safely
    let data;

    try {
        data = await response.json();
    } catch (error) {
        throw new ApiError(
            response.status,
            "server_error",
            "Server returned an invalid response.",
            null
        );
    }

    // 4. Handle unsuccessful HTTP responses
    if (!response.ok) {
        const { code, message, ...extra } = data.error;
        throw new ApiError(response.status, code, message, extra);
    }

    // 5. Return successful response data
    return data;
}

function login(email, password) {
    return request("POST", "/api/auth/login", { email, password });
}

function register(name, email, password) {
    return request("POST", "/api/auth/register", {
        name,
        email,
        password
    });
}

function logout() {
    return request("POST", "/api/auth/logout");
}

function me() {
    return request("GET", "/api/auth/me");
}

function listResources() {
    return request("GET", "/api/resources");
}

function getResource(resourceId) {
    return request("GET", `/api/resources/${resourceId}`);
}

function getAvailability(resourceId, date) {
    return request(
        "GET",
        `/api/resources/${resourceId}/availability?date=${date}`
    );
}

function createBooking(body) {
    return request("POST", "/api/bookings", body);
}

function myBookings() {
    return request("GET", "/api/bookings/mine");
}

function cancelBooking(bookingId) {
    return request("POST", `/api/bookings/${bookingId}/cancel`);
}

function adminBookings() {
    return request("GET", "/api/admin/bookings");
}

export {
    login,
    register,
    logout,
    me,
    listResources,
    getResource,
    getAvailability,
    createBooking,
    myBookings,
    cancelBooking,
    adminBookings
};