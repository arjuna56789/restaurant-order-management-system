// Main application file for the Restaurant Order and Supplier Management System
// Developed using React and Material UI

import React, { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Button,
  Card,
  CardContent,
  TextField,
  FormControlLabel,
  Checkbox,
  Grid,
  Paper,
  MenuItem,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  Stepper,
  Step,
  StepLabel,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";

import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  AddShoppingCart as AddShoppingCartIcon,
  ListAlt as ListAltIcon,
  Logout as LogoutIcon,
  Inventory2 as InventoryIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Store as StoreIcon,
  Assessment as AssessmentIcon,
  LocalShipping as LocalShippingIcon,
} from "@mui/icons-material";

// ---------- Mock data ----------

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const INITIAL_DISTRIBUTORS = [
  {
    id: "dist-1",
    name: "FreshFoods Supplier",
    contactPerson: "John Smith",
    email: "contact@freshfoods.com",
    phone: "+37060011111",
    address: "Vilnius, Lithuania",
    status: "Active",
  },
  {
    id: "dist-2",
    name: "Gourmet Wholesale",
    contactPerson: "Anna Brown",
    email: "sales@gourmetwholesale.com",
    phone: "+37060022222",
    address: "Kaunas, Lithuania",
    status: "Active",
  },
];

const MOCK_ORDERS = [
  {
    id: "ORD-1001",
    restaurantName: "Central Bistro",
    distributorId: "dist-1",
    status: "Processing",
    total: 201,
    createdAt: "2025-11-20 10:15",
    items: [
      { productId: "prod-1", quantity: 3 },
      { productId: "prod-2", quantity: 2 },
    ],
    deliveryDate: "2025-11-22",
    notes: "Please deliver before 12:00.",
  },
  {
    id: "ORD-1002",
    restaurantName: "Central Bistro",
    distributorId: "dist-2",
    status: "Pending",
    total: 68,
    createdAt: "2025-11-21 09:02",
    items: [
      { productId: "prod-4", quantity: 1 },
      { productId: "prod-3", quantity: 1 },
    ],
    deliveryDate: "2025-11-24",
    notes: "Standard delivery.",
  },
];

const INITIAL_CUSTOMERS = [
  {
    id: "cust-1",
    name: "Central Bistro",
    location: "City Center",
    lastOrder: "2025-11-21",
    monthlySpend: 1200,
    status: "Active",
    contactPerson: "Laura Bennett",
    phone: "+37061234567",
  },
  {
    id: "cust-2",
    name: "Green Garden",
    location: "Old Town",
    lastOrder: "2025-11-18",
    monthlySpend: 900,
    status: "Active",
    contactPerson: "Mark Hill",
    phone: "+37062345678",
  },
];

const MOCK_USERS = [
  { id: "user-1", name: "Restaurant Manager", role: "restaurantManager" },
  { id: "user-2", name: "Salesperson", role: "salesperson" },
  { id: "user-3", name: "Distributor", role: "distributor" },
  { id: "user-4", name: "Administrator", role: "admin" },
];

// ---------- Theme ----------

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1976d2" },
    background: { default: "#f4f5fb" },
  },
});

// ---------- Helpers ----------

function statusColor(status) {
  switch (status) {
    case "Pending":
      return "warning";
    case "Confirmed":
    case "Processing":
      return "info";
    case "Shipped":
      return "secondary";
    case "Delivered":
      return "success";
    case "Cancelled":
      return "error";
    case "Active":
      return "success";
    case "Inactive":
      return "default";
    default:
      return "default";
  }
}

function formatCurrency(value) {
  return `${Number(value).toFixed(2)} €`;
}

function getProductById(products, productId) {
  return products.find((product) => product.id === productId);
}

function calculateOrderTotal(order, products) {
  if (!order.items || !order.items.length) return order.total || 0;

  const calculatedTotal = order.items.reduce((sum, item) => {
    const product = getProductById(products, item.productId || item.id);
    const price = product?.price ?? item.price ?? 0;
    return sum + item.quantity * price;
  }, 0);

  return calculatedTotal || order.total || 0;
}

const drawerWidth = 260;

// ---------- Navigation per role ----------

function getMenuItems(role) {
  switch (role) {
    case "restaurantManager":
      return [
        { label: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
        {
          label: "New Order",
          icon: <AddShoppingCartIcon />,
          path: "/orders/new",
        },
        { label: "Orders", icon: <ListAltIcon />, path: "/orders" },
        {
          label: "Distributors",
          icon: <LocalShippingIcon />,
          path: "/manager/distributors",
        },
        {
          label: "Analytics",
          icon: <AssessmentIcon />,
          path: "/manager/analytics",
        },
      ];

    case "salesperson":
      return [
        {
          label: "Dashboard",
          icon: <DashboardIcon />,
          path: "/sales/dashboard",
        },
        { label: "Orders", icon: <ListAltIcon />, path: "/sales/orders" },
        { label: "Restaurants", icon: <StoreIcon />, path: "/sales/customers" },
        {
          label: "Sales Reports",
          icon: <AssessmentIcon />,
          path: "/sales/reports",
        },
      ];

    case "distributor":
      return [
        {
          label: "Dashboard",
          icon: <DashboardIcon />,
          path: "/distributor/dashboard",
        },
        {
          label: "Products",
          icon: <InventoryIcon />,
          path: "/distributor/products",
        },
        { label: "Orders", icon: <ListAltIcon />, path: "/distributor/orders" },
      ];

    case "admin":
      return [
        {
          label: "Dashboard",
          icon: <DashboardIcon />,
          path: "/admin/dashboard",
        },
        { label: "Users", icon: <PeopleIcon />, path: "/admin/users" },
        { label: "Settings", icon: <SettingsIcon />, path: "/admin/settings" },
      ];

    default:
      return [];
  }
}

function defaultPathForRole(role) {
  switch (role) {
    case "restaurantManager":
      return "/dashboard";
    case "salesperson":
      return "/sales/dashboard";
    case "distributor":
      return "/distributor/dashboard";
    case "admin":
      return "/admin/dashboard";
    default:
      return "/login";
  }
}

// ---------- Access control ----------

function AccessDeniedPage() {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Access Denied
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        You do not have permission to access this module.
      </Typography>
    </Box>
  );
}
// Protects routes based on user role permissions
function RoleRoute({ user, allowedRoles, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <AccessDeniedPage />;
  return children;
}

// ---------- Authenticated shell ----------

function ShellLayout({ user, onLogout, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = getMenuItems(user.role);

  const handleDrawerToggle = () => setMobileOpen((prev) => !prev);

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar>
        <Box>
          <Typography variant="h6" noWrap>
            Restaurant OMS
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user.name} • {user.role}
          </Typography>
        </Box>
      </Toolbar>

      <Divider />

      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider />

      <List>
        <ListItemButton onClick={onLogout}>
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            Web-Based Restaurant Order and Supplier Management System
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: "100vh",
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}

// ---------- Login ----------

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("manager@restaurant.com");
  const [password, setPassword] = useState("password");
  const [remember, setRemember] = useState(true);
  const [role, setRole] = useState("restaurantManager");

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = MOCK_USERS.find((u) => u.role === role)?.name || "User";

    onLogin({
      id: "user-current",
      name,
      role,
      restaurantName: "Central Bistro",
    });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Paper elevation={3} sx={{ maxWidth: 420, width: "100%", p: 4 }}>
        <Typography variant="h5" gutterBottom align="center">
          Sign in
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          mb={2}
        >
          Select a user role to access the corresponding system interface
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            required
            label="Email"
            margin="normal"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            fullWidth
            required
            label="Password"
            margin="normal"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel id="role-label">Role</InputLabel>
            <Select
              labelId="role-label"
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <MenuItem value="restaurantManager">Restaurant Manager</MenuItem>
              <MenuItem value="salesperson">Salesperson</MenuItem>
              <MenuItem value="distributor">Distributor</MenuItem>
              <MenuItem value="admin">Administrator</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Checkbox
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
            }
            label="Remember me"
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            sx={{ mt: 2, mb: 1 }}
          >
            Sign in
          </Button>

          <Typography variant="caption" color="text.secondary" display="block">
            This prototype demonstrates role-based access control and
            user-specific system functionality.
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

// ---------- Restaurant Manager ----------

// Restaurant Manager Dashboard

function ManagerDashboardPage({ user, orders, distributors, products }) {
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;
  const totalRevenue = orders.reduce(
    (sum, o) => sum + calculateOrderTotal(o, products),
    0,
  );
  const activeSuppliers = distributors.filter(
    (d) => d.status === "Active",
  ).length;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Welcome back, {user.name}
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Restaurant Manager view – overview of orders, suppliers, and financial
        data.
      </Typography>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Orders
              </Typography>
              <Typography variant="h5">{totalOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Pending Orders
              </Typography>
              <Typography variant="h5">{pendingOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Delivered Orders
              </Typography>
              <Typography variant="h5">{deliveredOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Spend
              </Typography>
              <Typography variant="h5">
                {formatCurrency(totalRevenue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Orders
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order #</TableCell>
                  <TableCell>Distributor</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Created At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => {
                  const distributor = distributors.find(
                    (d) => d.id === order.distributorId,
                  );
                  return (
                    <TableRow key={order.id} hover>
                      <TableCell>{order.id}</TableCell>
                      <TableCell>{distributor?.name || "Unknown"}</TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          size="small"
                          color={statusColor(order.status)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(calculateOrderTotal(order, products))}
                      </TableCell>
                      <TableCell>{order.createdAt}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Active Suppliers
            </Typography>
            <Typography variant="h3" mb={1}>
              {activeSuppliers}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Number of currently active distributors registered in the system.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

// Distributor product management page

function DistributorManagementPage({ distributors, onAddDistributor }) {
  const [form, setForm] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
  });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !form.name ||
      !form.contactPerson ||
      !form.email ||
      !form.phone ||
      !form.address
    ) {
      return;
    }

    onAddDistributor(form);

    setForm({
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
    });
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Distributor Management
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Restaurant manager can view existing distributors and add new supplier
        records to the system.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Registered Distributors
            </Typography>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Contact Person</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {distributors.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{d.name}</TableCell>
                    <TableCell>{d.contactPerson}</TableCell>
                    <TableCell>{d.email}</TableCell>
                    <TableCell>{d.phone}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={d.status}
                        color={statusColor(d.status)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }} component="form" onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom>
              Add New Distributor
            </Typography>

            <TextField
              fullWidth
              label="Distributor Name"
              margin="normal"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />

            <TextField
              fullWidth
              label="Contact Person"
              margin="normal"
              value={form.contactPerson}
              onChange={(e) => handleChange("contactPerson", e.target.value)}
            />

            <TextField
              fullWidth
              label="Email"
              margin="normal"
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />

            <TextField
              fullWidth
              label="Phone Number"
              margin="normal"
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
            />

            <TextField
              fullWidth
              label="Address"
              margin="normal"
              multiline
              minRows={2}
              value={form.address}
              onChange={(e) => handleChange("address", e.target.value)}
            />

            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
              Add Distributor
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

function NewOrderPage({ user, onCreateOrder, distributors, products }) {
  const [distributorId, setDistributorId] = useState(distributors[0]?.id || "");
  const [selectedItems, setSelectedItems] = useState([]);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  // Filter products according to selected distributor and search text

  const availableProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.distributorId === distributorId &&
          p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, distributorId, search],
  );

  const handleAddItem = (product) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleQuantityChange = (id, quantity) => {
    setSelectedItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.max(1, quantity || 1) } : i,
      ),
    );
  };

  const subtotal = selectedItems.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  // Creates a new order and stores it in application state

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedItems.length) return;

    const newOrder = {
      id: `ORD-${Math.floor(Math.random() * 9000 + 1000)}`,
      restaurantName: user.restaurantName,
      distributorId,
      status: "Pending",
      total: subtotal,
      createdAt: new Date().toLocaleString(),
      items: selectedItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      deliveryDate,
      notes,
    };

    onCreateOrder(newOrder);
    navigate("/orders");
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Create New Order
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Select a distributor, add products to the cart, and submit the order for
        processing.
      </Typography>

      <Grid container spacing={2} component="form" onSubmit={handleSubmit}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Distributor
            </Typography>

            <TextField
              select
              fullWidth
              label="Select Distributor"
              value={distributorId}
              onChange={(e) => setDistributorId(e.target.value)}
              sx={{ mb: 2 }}
            >
              {distributors
                .filter((d) => d.status === "Active")
                .map((d) => (
                  <MenuItem key={d.id} value={d.id}>
                    {d.name}
                  </MenuItem>
                ))}
            </TextField>

            <TextField
              fullWidth
              label="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ mb: 2 }}
            />

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {availableProducts.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.unit}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(p.price)}
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleAddItem(p)}
                      >
                        Add
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {!availableProducts.length && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No products found for this distributor.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Shopping Cart
            </Typography>

            {selectedItems.length ? (
              <Stack spacing={1}>
                {selectedItems.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography variant="body2">{item.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatCurrency(item.price)} / {item.unit}
                      </Typography>
                    </Box>

                    <TextField
                      type="number"
                      size="small"
                      sx={{ width: 80 }}
                      value={item.quantity}
                      onChange={(e) =>
                        handleQuantityChange(item.id, Number(e.target.value))
                      }
                    />
                  </Box>
                ))}

                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle1">
                  Subtotal: {formatCurrency(subtotal)}
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No items added yet.
              </Typography>
            )}
          </Paper>

          <Paper sx={{ p: 2 }}>
            <TextField
              fullWidth
              label="Requested delivery date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Notes for distributor"
              multiline
              minRows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              sx={{ mb: 2 }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={!selectedItems.length}
            >
              Submit Order
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

function OrdersListPage({ orders, distributors, products }) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter ? order.status === statusFilter : true;
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.restaurantName.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Orders
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        View, search, and track restaurant orders.
      </Typography>

      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Search by Order ID or Restaurant"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              select
              fullWidth
              label="Filter by Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All Statuses</MenuItem>
              {ORDER_STATUSES.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order #</TableCell>
              <TableCell>Distributor</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredOrders.map((order) => {
              const distributor = distributors.find(
                (d) => d.id === order.distributorId,
              );

              return (
                <TableRow key={order.id} hover>
                  <TableCell>{order.id}</TableCell>
                  <TableCell>{distributor?.name || "Unknown"}</TableCell>
                  <TableCell>
                    <Chip
                      label={order.status}
                      size="small"
                      color={statusColor(order.status)}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(calculateOrderTotal(order, products))}
                  </TableCell>
                  <TableCell>{order.createdAt}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}

            {!filteredOrders.length && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No orders match the selected filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

function OrderDetailsPage({ orders, distributors, products }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Order not found
        </Typography>
        <Button variant="outlined" onClick={() => navigate("/orders")}>
          Back to Orders
        </Button>
      </Box>
    );
  }

  const distributor = distributors.find((d) => d.id === order.distributorId);
  const activeStep = ORDER_STATUSES.indexOf(order.status);

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Order {order.id}
      </Typography>

      <Typography variant="body2" color="text.secondary" mb={2}>
        Distributor: {distributor?.name || "Unknown"} | Status:{" "}
        <Chip
          label={order.status}
          color={statusColor(order.status)}
          size="small"
        />
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Order Timeline
            </Typography>
            <Stepper
              activeStep={activeStep === -1 ? 0 : activeStep}
              alternativeLabel
            >
              {ORDER_STATUSES.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Items
            </Typography>

            {order.items && order.items.length ? (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Product</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Unit</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Subtotal</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {order.items.map((item) => {
                    const product = getProductById(
                      products,
                      item.productId || item.id,
                    );
                    const productName = product?.name || "Product not found";
                    const unit = product?.unit || "-";
                    const price = product?.price || 0;

                    return (
                      <TableRow key={item.productId || item.id}>
                        <TableCell>{productName}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{unit}</TableCell>
                        <TableCell align="right">
                          {formatCurrency(price)}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(price * item.quantity)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No item details are available for this order.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Summary
            </Typography>

            <Typography variant="body2">
              Restaurant: <strong>{order.restaurantName}</strong>
            </Typography>
            <Typography variant="body2">
              Total:{" "}
              <strong>
                {formatCurrency(calculateOrderTotal(order, products))}
              </strong>
            </Typography>
            <Typography variant="body2">
              Created at: <strong>{order.createdAt}</strong>
            </Typography>

            {order.deliveryDate && (
              <Typography variant="body2">
                Requested delivery: <strong>{order.deliveryDate}</strong>
              </Typography>
            )}

            {order.notes && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                Notes: <strong>{order.notes}</strong>
              </Typography>
            )}
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Actions
            </Typography>
            <Stack spacing={1}>
              <Button variant="outlined" onClick={() => navigate("/orders")}>
                Back to Orders
              </Button>
              <Button
                variant="outlined"
                color="error"
                disabled={
                  order.status === "Cancelled" || order.status === "Delivered"
                }
              >
                Cancel Order (demo only)
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

function ManagerAnalyticsPage({ orders, distributors, products }) {
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const totalSpend = orders.reduce(
    (sum, o) => sum + calculateOrderTotal(o, products),
    0,
  );
  const avgOrderValue = totalOrders ? totalSpend / totalOrders : 0;

  const supplierSpend = distributors.map((supplier) => {
    const supplierOrders = orders.filter(
      (o) => o.distributorId === supplier.id,
    );
    const spend = supplierOrders.reduce(
      (sum, o) => sum + calculateOrderTotal(o, products),
      0,
    );
    return { name: supplier.name, spend };
  });

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Analytics Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        This dashboard visualizes key system data such as order statistics,
        supplier activity, and spending indicators.
      </Typography>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Orders
              </Typography>
              <Typography variant="h5">{totalOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Delivered Orders
              </Typography>
              <Typography variant="h5">{deliveredOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Pending Orders
              </Typography>
              <Typography variant="h5">{pendingOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Average Order Value
              </Typography>
              <Typography variant="h5">
                {formatCurrency(avgOrderValue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Supplier Spending Summary
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Supplier</TableCell>
                  <TableCell align="right">Total Spend</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {supplierSpend.map((supplier) => (
                  <TableRow key={supplier.name}>
                    <TableCell>{supplier.name}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(supplier.spend)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Monthly Spend (Mock)
            </Typography>
            <Typography variant="h4" mt={1}>
              2 430.00 €
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Compared to last month: +8%
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

// ---------- Salesperson ----------

function SalesDashboardPage({ orders, customers, products }) {
  const activeCustomers = customers.filter((c) => c.status === "Active").length;
  const pipelineOrders = orders.filter(
    (o) => o.status === "Pending" || o.status === "Confirmed",
  ).length;
  const totalSales = orders.reduce(
    (sum, o) => sum + calculateOrderTotal(o, products),
    0,
  );

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Sales Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Salesperson view – monitor restaurant orders and customer activity.
      </Typography>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Active Customers
              </Typography>
              <Typography variant="h5">{activeCustomers}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Pipeline Orders
              </Typography>
              <Typography variant="h5">{pipelineOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Sales Value
              </Typography>
              <Typography variant="h5">{formatCurrency(totalSales)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function SalesOrdersPage({ orders, products }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Customer Orders
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Salesperson can view restaurant orders and their current statuses.
      </Typography>
      <Paper sx={{ p: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Order #</TableCell>
              <TableCell>Restaurant</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell>{o.id}</TableCell>
                <TableCell>{o.restaurantName}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={o.status}
                    color={statusColor(o.status)}
                  />
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(calculateOrderTotal(o, products))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

function SalesCustomersPage({
  customers,
  onAddCustomer,
  onToggleCustomerStatus,
}) {
  const [form, setForm] = useState({
    name: "",
    location: "",
    lastOrder: "",
    monthlySpend: "",
    contactPerson: "",
    phone: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.location) return;

    onAddCustomer({
      name: form.name,
      location: form.location,
      lastOrder: form.lastOrder || "N/A",
      monthlySpend: Number(form.monthlySpend || 0),
      contactPerson: form.contactPerson || "N/A",
      phone: form.phone || "N/A",
    });

    setForm({
      name: "",
      location: "",
      lastOrder: "",
      monthlySpend: "",
      contactPerson: "",
      phone: "",
    });
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Restaurants / Customers
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Salesperson can manage restaurant customers, register new clients, and
        monitor their business activity.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Customer List
            </Typography>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Restaurant</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Last Order</TableCell>
                  <TableCell align="right">Monthly Spend</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.location}</TableCell>
                    <TableCell>
                      {c.contactPerson}
                      <br />
                      <Typography variant="caption" color="text.secondary">
                        {c.phone}
                      </Typography>
                    </TableCell>
                    <TableCell>{c.lastOrder}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(c.monthlySpend)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={c.status}
                        color={statusColor(c.status)}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        onClick={() => onToggleCustomerStatus(c.id)}
                      >
                        {c.status === "Active" ? "Deactivate" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }} component="form" onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom>
              Add New Customer
            </Typography>

            <TextField
              fullWidth
              label="Restaurant Name"
              margin="normal"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />

            <TextField
              fullWidth
              label="Location"
              margin="normal"
              value={form.location}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, location: e.target.value }))
              }
            />

            <TextField
              fullWidth
              label="Contact Person"
              margin="normal"
              value={form.contactPerson}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, contactPerson: e.target.value }))
              }
            />

            <TextField
              fullWidth
              label="Phone Number"
              margin="normal"
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />

            <TextField
              fullWidth
              label="Last Order Date"
              type="date"
              margin="normal"
              InputLabelProps={{ shrink: true }}
              value={form.lastOrder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, lastOrder: e.target.value }))
              }
            />

            <TextField
              fullWidth
              label="Monthly Spend"
              type="number"
              margin="normal"
              value={form.monthlySpend}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, monthlySpend: e.target.value }))
              }
            />

            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
              Add Customer
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

function SalesReportsPage({ orders, customers, products }) {
  const totalOrders = orders.length;
  const confirmedOrders = orders.filter(
    (o) => o.status === "Confirmed" || o.status === "Delivered",
  ).length;
  const totalSalesValue = orders.reduce(
    (sum, o) => sum + calculateOrderTotal(o, products),
    0,
  );
  const averageOrderValue = totalOrders ? totalSalesValue / totalOrders : 0;
  const activeCustomers = customers.filter((c) => c.status === "Active").length;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Sales Reports
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        This section helps the salesperson evaluate customer activity and sales
        performance.
      </Typography>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Orders
              </Typography>
              <Typography variant="h5">{totalOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Confirmed / Delivered
              </Typography>
              <Typography variant="h5">{confirmedOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Sales
              </Typography>
              <Typography variant="h5">
                {formatCurrency(totalSalesValue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Average Order Value
              </Typography>
              <Typography variant="h5">
                {formatCurrency(averageOrderValue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Customer Activity Summary
            </Typography>
            <Typography variant="body1" mb={1}>
              Active Customers: <strong>{activeCustomers}</strong>
            </Typography>
            <Typography variant="body1">
              Total Customer Records: <strong>{customers.length}</strong>
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Sales Performance Note
            </Typography>
            <Typography variant="body2" color="text.secondary">
              The salesperson can use these indicators to evaluate order volume,
              customer engagement, and overall sales contribution.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

// ---------- Distributor ----------

function DistributorDashboardPage({ orders }) {
  const totalOrders = orders.length;
  const shipped = orders.filter((o) => o.status === "Shipped").length;
  const pending = orders.filter((o) => o.status === "Pending").length;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Distributor Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Distributor view – monitor incoming orders and product catalog activity.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Total Orders
              </Typography>
              <Typography variant="h5">{totalOrders}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Pending Orders
              </Typography>
              <Typography variant="h5">{pending}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">
                Shipped
              </Typography>
              <Typography variant="h5">{shipped}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function DistributorProductsPage({ products }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Product Catalog
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Distributor manages the product catalog, prices, and availability.
      </Typography>

      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button variant="contained">Add Product</Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.unit}</TableCell>
                <TableCell align="right">{formatCurrency(p.price)}</TableCell>
                <TableCell>
                  <Chip size="small" label="Active" color="success" />
                </TableCell>
                <TableCell align="right">
                  <Button size="small">Edit</Button>
                  <Button size="small" color="error">
                    Deactivate
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

function DistributorOrdersPage({ orders, products }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Incoming Orders
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Distributor can view incoming restaurant orders.
      </Typography>
      <Paper sx={{ p: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Order #</TableCell>
              <TableCell>Restaurant</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell>{o.id}</TableCell>
                <TableCell>{o.restaurantName}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={o.status}
                    color={statusColor(o.status)}
                  />
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(calculateOrderTotal(o, products))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

// ---------- Administrator ----------

function SysDashboardPage() {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Administrator Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        System-wide overview of users, tenants, and core settings.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">Total Organizations</Typography>
              <Typography variant="h5">12</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">Total Users</Typography>
              <Typography variant="h5">87</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function SysUsersPage() {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Users
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Administrator manages system users and organizational access.
      </Typography>

      <Paper sx={{ p: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Organization</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Users</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Central Bistro</TableCell>
              <TableCell>Restaurant</TableCell>
              <TableCell>5</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>FreshFoods Supplier</TableCell>
              <TableCell>Distributor</TableCell>
              <TableCell>12</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

function SysSettingsPage() {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Administrator manages global system settings.
      </Typography>

      <Paper sx={{ p: 2 }}>
        <FormControlLabel
          control={<Checkbox defaultChecked />}
          label="Enable email notifications"
        />
        <FormControlLabel control={<Checkbox />} label="Maintenance mode" />
      </Paper>
    </Box>
  );
}

// ---------- App ----------

export default function App() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [distributors, setDistributors] = useState(INITIAL_DISTRIBUTORS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [products, setProducts] = useState([]);

  // Load products dynamically from products.txt
  // This allows adding new products without editing the React code

  useEffect(() => {
    fetch("/products.txt")
      .then((response) => response.text())
      .then((text) => {
        const loadedProducts = text
          .trim()
          .split("\n")
          .filter((line) => line.trim() !== "")
          .map((line) => {
            const [id, distributorId, name, price, unit] = line
              .split(",")
              .map((value) => value.trim());

            return {
              id,
              distributorId,
              name,
              price: Number(price),
              unit,
            };
          });

        setProducts(loadedProducts);
      })
      .catch((error) => {
        console.error("Failed to load products.txt:", error);
      });
  }, []);

  // Order flow: Pending -> Processing -> Shipped -> Delivered
  useEffect(() => {
    const timer = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order.status === "Pending") {
            return { ...order, status: "Confirmed" };
          }

          if (order.status === "Confirmed") {
            return { ...order, status: "Processing" };
          }

          if (order.status === "Processing") {
            return { ...order, status: "Shipped" };
          }

          if (order.status === "Shipped") {
            return { ...order, status: "Delivered" };
          }

          return order;
        }),
      );
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const handleLogin = (u) => setUser(u);
  const handleLogout = () => setUser(null);

  const handleCreateOrder = (order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handleAddDistributor = (distributor) => {
    setDistributors((prev) => [
      ...prev,
      {
        ...distributor,
        id: `dist-${prev.length + 1}`,
        status: "Active",
      },
    ]);
  };

  const handleAddCustomer = (customer) => {
    setCustomers((prev) => [
      ...prev,
      {
        ...customer,
        id: `cust-${prev.length + 1}`,
        status: "Active",
      },
    ]);
  };

  const handleToggleCustomerStatus = (customerId) => {
    setCustomers((prev) =>
      prev.map((customer) =>
        customer.id === customerId
          ? {
              ...customer,
              status: customer.status === "Active" ? "Inactive" : "Active",
            }
          : customer,
      ),
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <Router>
        {user ? (
          <ShellLayout user={user} onLogout={handleLogout}>
            <Routes>
              <Route
                path="/"
                element={
                  <Navigate to={defaultPathForRole(user.role)} replace />
                }
              />

              <Route
                path="/dashboard"
                element={
                  <RoleRoute user={user} allowedRoles={["restaurantManager"]}>
                    <ManagerDashboardPage
                      user={user}
                      orders={orders}
                      distributors={distributors}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/orders/new"
                element={
                  <RoleRoute user={user} allowedRoles={["restaurantManager"]}>
                    <NewOrderPage
                      user={user}
                      onCreateOrder={handleCreateOrder}
                      distributors={distributors}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/orders"
                element={
                  <RoleRoute user={user} allowedRoles={["restaurantManager"]}>
                    <OrdersListPage
                      orders={orders}
                      distributors={distributors}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/orders/:id"
                element={
                  <RoleRoute user={user} allowedRoles={["restaurantManager"]}>
                    <OrderDetailsPage
                      orders={orders}
                      distributors={distributors}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/manager/distributors"
                element={
                  <RoleRoute user={user} allowedRoles={["restaurantManager"]}>
                    <DistributorManagementPage
                      distributors={distributors}
                      onAddDistributor={handleAddDistributor}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/manager/analytics"
                element={
                  <RoleRoute user={user} allowedRoles={["restaurantManager"]}>
                    <ManagerAnalyticsPage
                      orders={orders}
                      distributors={distributors}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/sales/dashboard"
                element={
                  <RoleRoute user={user} allowedRoles={["salesperson"]}>
                    <SalesDashboardPage
                      orders={orders}
                      customers={customers}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/sales/orders"
                element={
                  <RoleRoute user={user} allowedRoles={["salesperson"]}>
                    <SalesOrdersPage orders={orders} products={products} />
                  </RoleRoute>
                }
              />

              <Route
                path="/sales/customers"
                element={
                  <RoleRoute user={user} allowedRoles={["salesperson"]}>
                    <SalesCustomersPage
                      customers={customers}
                      onAddCustomer={handleAddCustomer}
                      onToggleCustomerStatus={handleToggleCustomerStatus}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/sales/reports"
                element={
                  <RoleRoute user={user} allowedRoles={["salesperson"]}>
                    <SalesReportsPage
                      orders={orders}
                      customers={customers}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/distributor/dashboard"
                element={
                  <RoleRoute user={user} allowedRoles={["distributor"]}>
                    <DistributorDashboardPage orders={orders} />
                  </RoleRoute>
                }
              />

              <Route
                path="/distributor/products"
                element={
                  <RoleRoute user={user} allowedRoles={["distributor"]}>
                    <DistributorProductsPage products={products} />
                  </RoleRoute>
                }
              />

              <Route
                path="/distributor/orders"
                element={
                  <RoleRoute user={user} allowedRoles={["distributor"]}>
                    <DistributorOrdersPage
                      orders={orders}
                      products={products}
                    />
                  </RoleRoute>
                }
              />

              <Route
                path="/admin/dashboard"
                element={
                  <RoleRoute user={user} allowedRoles={["admin"]}>
                    <SysDashboardPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/admin/users"
                element={
                  <RoleRoute user={user} allowedRoles={["admin"]}>
                    <SysUsersPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/admin/settings"
                element={
                  <RoleRoute user={user} allowedRoles={["admin"]}>
                    <SysSettingsPage />
                  </RoleRoute>
                }
              />

              <Route
                path="*"
                element={
                  <Navigate to={defaultPathForRole(user.role)} replace />
                }
              />
            </Routes>
          </ShellLayout>
        ) : (
          <Routes>
            <Route
              path="/login"
              element={<LoginPage onLogin={handleLogin} />}
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </Router>
    </ThemeProvider>
  );
}
