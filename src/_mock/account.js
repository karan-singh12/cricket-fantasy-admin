

const name = localStorage.getItem("name")
const email = localStorage.getItem("email")

const account = {
  displayName: name,
  email: email,
  photoURL: "/assets/images/avatars/mm.jpg",
};

export default account;
