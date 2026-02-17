import AxiosInterceptor from "../utils/AxiosInterceptor";

const  teamsManagerService = {
  getAll: (value) => AxiosInterceptor().post(`/teamManager/getAllFantasyTeams`, value),
  getbyid:(id)=>AxiosInterceptor().get(`/teamManager/getFantasyTeamById/${id.id}`,)
  
};
export default teamsManagerService;
