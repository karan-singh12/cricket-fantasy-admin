import AxiosInterceptor from "../utils/AxiosInterceptor";
let BASE = "/fantasypoints"
const FantasyPoints = {
    add: (value) => AxiosInterceptor().post(`${BASE}/create`, value),
    edit: (value) => AxiosInterceptor().post(`${BASE}/update`, value),
    delete: (value) => AxiosInterceptor().post(`${BASE}`, value),
    getAll: (value) => AxiosInterceptor().post(`${BASE}/getAll`  , value),
    getById: (id) => AxiosInterceptor().get(`${BASE}/${id.id}`),
    
    
};

export default FantasyPoints;