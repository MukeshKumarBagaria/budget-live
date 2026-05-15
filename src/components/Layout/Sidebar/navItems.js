import {
  Dashboard,
  NotificationsActive,
  ListAlt,
  Group,
  Description,
  Badge,
  TrackChanges,
  Assessment,
} from "@mui/icons-material";

/**
 * navItems.js — sidebar navigation config
 * Each item can have:
 *   path      → navigates directly
 *   children  → opens floating submenu on hover
 *               each child can also have children → second floating panel
 */
export const getNavItems = (role) => [
  {
    text: "Dashboard",
    icon: Dashboard,
    path: "/dashboard",
  },
  {
    text: "Notification and Alert",
    icon: NotificationsActive,
    path: "/notifications",
  },
  {
    text: "Worklist",
    icon: ListAlt,
    path: "/worklist/demand-head",
    // count: 28,
    children: [
      { text: "Demand Number", path: "/worklist/demand-head" },
      { text: "Major Head", path: "/worklist/major-head" },
      { text: "Sub Major Head", path: "/worklist/sub-major-head" },
      { text: "Minor Head", path: "/worklist/minor-head" },
      { text: "Segment Code", path: "/worklist/segment-code" },
      { text: "Object Code", path: "/worklist/object-code" },
      { text: "Detail Head", path: "/worklist/detail-head" },
      { text: "Book Number", path: "/worklist/book-no" },
    ],
  },
  role === 'creator' ? {
    text: "Budget Head Configuration",
    icon: Group,
    children: [
      {
        text: "Demand Number",
        children: [
          { text: "Create New Demand Number", path: "/demand-master/create" },
          { text: "Search/Update Demand Number", path: "/search-update/demand-head" },
        ],
      },
      {
        text: "Major Head Master",
        children: [
          { text: "Create Major Head", path: "/major-head-master/create" },
          { text: "Search/Update Major Head", path: "/search-update/major-head" },
        ],
      },
      {
        text: "Sub Major Head Master",
        children: [
          { text: "Create Sub Major Head", path: "/sub-major-head-master/create" },
          { text: "Search/Update Sub Major Head", path: "/search-update/sub-major-head" },
        ],
      },
      {
        text: "Minor Head Master",
        children: [
          { text: "Create Minor Head", path: "/minor-head-master/create" },
          { text: "Search/Update Minor Head", path: "/search-update/minor-head" },
        ],
      },
      {
        text: "Segment Code Master",
        children: [
          { text: "Create Segment Code", path: "/segment-code-master/create" },
          { text: "Search/Update Segment Code", path: "/search-update/segment-code" },
        ],
      },
      {
        text: "Object Code Master",
        children: [
          { text: "Create Object Code", path: "/object-code-master/create" },
          { text: "Search/Update Object Code", path: "/search-update/object-code" },
        ],
      },
      {
        text: "Detail Head Master",
        children: [
          { text: "Create Detail Head", path: "/detail-head-master/create" },
          { text: "Search/Update Detail Head", path: "/search-update/detail-head" },
        ],
      },
      {
        text: "Book Number Master",
        children: [
          { text: "Create Book Number", path: "/book-no-master/create" },
          { text: "Search/Update Book Number", path: "/search-update/book-no" },
        ],
      },
    ],
  } : null,
  {
    text: "Post Retirement Claims",
    icon: Description,
    path: "/retirement-claims",
  },
  {
    text: "e-Profile",
    icon: Badge,
    path: "/e-profile",
  },
  {
    text: "Request Status Tracking System",
    icon: TrackChanges,
    path: "/tracking",
  },
  {
    text: "Audit",
    icon: Assessment,
    path: "/audit",
  },
];
