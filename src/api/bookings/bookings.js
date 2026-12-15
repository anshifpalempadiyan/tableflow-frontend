import api from '../axios'


export const createBooking = async (body) => {
    try {
        const { data } = await api.post('/bookings', body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const getBookings = async (params) => {
    try {
        const { data } = await api.get('/bookings', { params } )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const updateBooking = async (id, body) => {
    try {
        const { data } = await api.patch(`/bookings/${id}`, body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const setBookingStatus = async (id, status) => {
    try {
        const { data } = await api.patch(`/bookings/${id}/status`, { status } )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const saveBookingTables = async (id, body) => {
    try {
        const { data } = await api.put(`/bookings/${id}/tables`, body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const createMerge = async (id, body) => {
    try {
        const { data } = await api.post(`/bookings/${id}/merges`, body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const updateMerge = async (id, mergeId, body) => {
    try {
        const { data } = await api.put(`/bookings/${id}/merges/${mergeId}`, body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const deleteMerge = async (id, mergeId) => {
    try {
        const { data } = await api.delete(`/bookings/${id}/merges/${mergeId}` )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}