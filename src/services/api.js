// services/api.js
import axios from 'axios';

// Create a reusable axios instance
const api = axios.create({
    baseURL: 'http://172.20.10.5:8000/api',
    timeout: 30000, // optional: 10s timeout
    headers: {
        'Content-Type': 'application/json',
    },
});
export const sendOtpfun = async (phone) => {
    try {
        const response = await api.post('/otp/send', { phone });
        return response;
    }
    catch (error) {
        console.error('Error sending OTP:', error);
        throw error;
    }
};

export const resendOtpApi = async (phone) => {
    try {
        const response = await api.post('/otp/resend', { phone });
        return response
    } catch (error) {
        console.log("Error while resending otp", error)
        return error
    }
}

export const verifyOtpApi = async (otp) => {
    try {
        const response = await api.post('/otp/verify', { otp });
        return response
    } catch (error) {
        return error.response
    }
}
export const submitUserApi = async (payload) => {
    try {
        const response = await api.post('/save/users', payload, { headers: { "Content-Type": "application/json" }, });
        return response
    } catch (error) {
        return error.response
    }
}

export const UpdateUser = async (userId, payload) => {
    try {
        const response = await api.put(`/update/${userId}`, payload);
        return response.data;
    }
    catch (error) {
        console.error("UpdateUser error:", error.response?.data || error.message);
        return error.response;
    }
};

