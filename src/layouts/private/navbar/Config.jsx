import SvgColor from "../../../components/svg-color";
import {
  Email,
  People,
  Report,
  Help,
  QuestionAnswer,
  Article,
  ContentCopy,
  EmojiEvents,
  SupportAgent,
  Score,
  ContentPaste,
  SportsSoccer,
  ContentPaste as ContentPasteIcon,
  List,
  Add,
  Send,
} from "@mui/icons-material";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import AssuredWorkloadIcon from "@mui/icons-material/AssuredWorkload";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PersonIcon from "@mui/icons-material/Person";
import CollectionsIcon from "@mui/icons-material/Collections";
import GroupsIcon from "@mui/icons-material/Groups";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import WebIcon from "@mui/icons-material/Web";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
// import BlockIcon from "@mui/icons-material/Block";
// import AccessibilityNewIcon from "@mui/icons-material/AccessibilityNew";
// import FiberManualRecordOutlinedIcon from "@mui/icons-material/FiberManualRecordOutlined";
// import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
// import TimelineIcon from "@mui/icons-material/Timeline";
// import ShowChartIcon from "@mui/icons-material/ShowChart";
// import BlurCircularIcon from "@mui/icons-material/BlurCircular";
// import PaidIcon from "@mui/icons-material/Paid";
// import WalletIcon from "@mui/icons-material/Wallet";
// import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
// import SportsCricketIcon from "@mui/icons-material/SportsCricket";
// import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
// import WebAssetIcon from "@mui/icons-material/WebAsset";
// import Diversity3Icon from "@mui/icons-material/Diversity3";
// import SummarizeIcon from "@mui/icons-material/Summarize";
// import AssessmentIcon from "@mui/icons-material/Assessment";
// import SettingsIcon from "@mui/icons-material/Settings";

const icon = (name) => (
  <SvgColor
    src={`/assets/icons/navbar/${name}.svg`}
    sx={{ width: 1, height: 1 }}
  />
);

const navConfig = [
  // 1. Dashboard - Main overview
  {
    title: "dashboard",
    path: "/dashboard",
    icon: icon("ic_analytics"),
  },

  // 2. User Management
  {
    title: "Users",
    icon: <PersonIcon />,
    children: [
      {
        title: "List",
        path: "/users",
        icon: <List />,
      },
      {
        title: "Add",
        path: "/users/add",
        icon: <Add />,
      },
    ],
  },

  {
    title: "Bot Users",
    icon: <PersonIcon />,
    children: [
      {
        title: "List",
        path: "/bots",
        icon: <List />,
      },
      // {
      //   title: "Add",
      //   path: "/bots/add",
      //   icon: <Add />,
      // },
    ],
  },

  // 3. Admin Management
  {
    title: "Sub Admin",
    icon: <SupervisorAccountIcon />,
    children: [
      {
        title: "List",
        path: "/sub-admin",
        icon: <List />,
      },
      {
        title: "Add",
        path: "/sub-admin/add",
        icon: <Add />,
      },
    ],
  },
  // {
  //   title: "Blocked Ips",
  //   icon: <BlockIcon />,
  //   children: [
  //     {
  //       title: "List",
  //       path: "/blocked-ips",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //     {
  //       title: "Add",
  //       path: "/blocked-ips/add",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //   ],
  // },

  // 4. Tournament & Teams
  {
    title: "Tournament Teams",
    icon: <EmojiEvents />,
    path: "/tournaments",
  },
  {
    title: "Teams Manager",
    icon: <GroupsIcon />,
    path: "/teamsmanager",
  },
  {
    title: "Bot Teams Manager",
    icon: <GroupsIcon />,
    path: "/teamsmanagerbot",
  },

  // 5. Contest Management
  {
    title: "Contest Manager",
    icon: <SportsEsportsIcon />,
    children: [
      {
        title: "List",
        path: "/contest",
        icon: <List />,
      },
      {
        title: "Add",
        path: "/contest/add",
        icon: <Add />,
      },
    ],
  },

  // 6. Fantasy & Scoring
  {
    title: "Fantasy points",
    path: "/fantasypoints",
    icon: <Score />,
  },
  // {
  //   title: "Schedule Contest",
  //   path: "/schedule",
  //   icon: <ShowChartIcon />,
  // },
  // {
  //   title: "Language",
  //   path: "/language",
  //   icon: <BlurCircularIcon />,
  // },

  // 7. Communication & Notifications
  {
    title: "Notification Manager",
    icon: <NotificationsActiveIcon />,
    children: [
      {
        title: "Sent",
        path: "/notification_manager/sent",
        icon: <Send />,
      },
    ],
  },
  {
    title: "Notification Templates",
    icon: <Article />,
    path: "/notificationTemplates",
  },
  {
    title: "Email Template Management",
    path: "/email-template",
    icon: <Email />,
  },

  // 8. Content Management
  {
    title: "CMS Management",
    icon: <ContentPasteIcon />,
    children: [
      {
        title: "List",
        path: "/cms",
        icon: <List />,
      },
      {
        title: "How to Play",
        path: "/howtoplay",
        icon: <Help />,
      },
      {
        title: "Webiste Media",
        path: "/webmedia",
        icon: <CollectionsIcon />,
      },
    ],
  },
  {
    title: "Banner Manager",
    icon: <WebIcon />,
    children: [
      {
        title: "List",
        path: "/banners",
        icon: <List />,
      },
      {
        title: "Add",
        path: "/banners/add",
        icon: <Add />,
      },
    ],
  },
  // {
  //   title: "Web Banner Manager",
  //   icon: <WebAssetIcon />,
  //   children: [
  //     {
  //       title: "List",
  //       path: "/web-banners",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //   ],
  // },
  // {
  //   title: "Ranking Manager",
  //   path: "/ranking",
  //   icon: <SummarizeIcon />,
  // },

  // 9. Support & Help
  {
    title: "Support",
    path: "/support",
    icon: <SupportAgent />,
  },
  {
    title: "FAQ's",
    path: "/faqs",
    icon: <FormatListBulletedIcon />,
  },
  // {
  //   title: "Referral Program",
  //   path: "/referalprogram",
  //   icon: <PaidIcon />,
  // },
  // {
  //   title: "Wallet Manager",
  //   path: "/wallets",
  //   icon: <WalletIcon />,
  // },
  // {
  //   title: "Earning Manager",
  //   path: "/earning",
  //   icon: <AccountBalanceWalletIcon />,
  // },
  // {
  //   title: "Player Manager",
  //   icon: <SportsCricketIcon />,
  //   children: [
  //     {
  //       title: "List",
  //       path: "/series-players",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //   ],
  // },
  // {
  //   title: "Payment Offers",
  //   icon: <AttachMoneyIcon />,
  //   children: [
  //     {
  //       title: "List",
  //       path: "/payment-offers",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //     {
  //       title: "Add",
  //       path: "/payment-offers/add",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //   ],
  // },

  // 10. Financial & Settings
  {
    title: "Payment Managment",
    path: "/payment-managment",
    icon: <AssuredWorkloadIcon />,
  },

  // {
  //   title: "Settings",
  //   path: "/settings",
  //   icon: <SettingsIcon />,
  // },
  // {
  //   title: "Site Settings",
  //   path: "/user/site",
  //   icon: <SettingsIcon />,
  // },
  // {
  //   title: "Email Template Management",
  //   path: "/email-template",
  //   icon: <Email />,
  // },
  {
    title: "Profile",
    path: "/profile",
    icon: <ManageAccountsIcon />,
  },
  // {
  //   title: "CMS Management",
  //   icon: icon("content"),
  //   children: [
  //     {
  //       title: "CMS List",
  //       path: "/cms",
  //       icon: <FiberManualRecordOutlinedIcon />,
  //     },
  //   ],
  // },
  // {
  //   title: "CMS Management",
  //   icon: <ContentPasteIcon />,
  //   children: [
  //     {
  //       title: "List",
  //       path: "/cms",
  //       icon: <List />,
  //     },
  //     {
  //       title: "How to Play",
  //       path: "/howtoplay",
  //       icon: <Help />,
  //     },
  //   ],
  // },
];

export default navConfig;
