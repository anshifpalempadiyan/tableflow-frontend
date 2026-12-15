import api from '../axios'


export const initDashboard = async (body) => {
    try {
        const { data } = await api.post('/dashboard/init', body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const saveDashboardSettings = async (body) => {
    try {
        const { data } = await api.patch('/dashboard/settings', body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const saveTableSettings = async (tableId, body) => {
    try {
        const { data } = await api.patch(`/dashboard/tables/${encodeURIComponent(tableId)}`, body )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}

export const getFreeTables = async (params) => {
    try {
        const { data } = await api.get('/dashboard/free-tables', { params } )
        return data
    } catch (error) {
        // console.log(error.response.data);
        return error.response?.data;
    }
}