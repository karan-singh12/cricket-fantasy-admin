import AxiosInterceptor from "../utils/AxiosInterceptor";
let BASE = "/bot";
const botuserService = {
  getAll: (value) => AxiosInterceptor().post(`${BASE}/getAllBotUser`, value),
  myteams: (value) =>
    AxiosInterceptor().post(`/teamManager/getAllFantasyTeamsBot`, value),
  generatebotuser: () => AxiosInterceptor().post(`${BASE}/addBotUser`),
  updateBotUser: (value) =>
    AxiosInterceptor().post(`${BASE}/updatebotuser`, value),

  getById: (id) => AxiosInterceptor().get(`${BASE}/${id}`),

  getfteambyid: (id) =>
    AxiosInterceptor().get(`/teamManager/getFantasyTeamById/${id}`),

  // Fantasy team
  createFantasyTeam: (value) =>
    AxiosInterceptor().post(`${BASE}/createFantasyTeam`, value),
  addPlayersToFantasyTeam: (value) =>
    AxiosInterceptor().post(`${BASE}/selectPlayers`, value),
  joincontest: (value) => AxiosInterceptor().post(`${BASE}/joinContest`, value),
  editFantasyTeam: (value) =>
    AxiosInterceptor().post(`${BASE}/editFantasyTeam`, value),

  edit: (value) => AxiosInterceptor().post(`${BASE}/updateUser`, value),
  add: (value) => AxiosInterceptor().post(`${BASE}/addUser`, value),
  delete: (value) => AxiosInterceptor().post(`${BASE}/deleteUser`, value),
  generatereferall: (value) =>
    AxiosInterceptor().post(`${BASE}/addReferralCode`, value),
  changeStatus: (value) =>
    AxiosInterceptor().post(`${BASE}/changeStatus`, value),
};

export default botuserService;
