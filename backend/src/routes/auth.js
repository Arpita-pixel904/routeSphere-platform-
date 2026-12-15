import { Router } from "express";
import { signToken } from "../middleware/authMiddleware.js";

const router = Router();

const DEMO_USERS = [
  {
    id: "USR-ADM-01",
    email: "admin@routesphere.io",
    role: "ADMIN",
    name: "Arpita Admin",
  },
  {
    id: "USR-DSP-01",
    email: "dispatch@routesphere.io",
    role: "DISPATCHER",
    name: "Lead Dispatcher",
  },
  {
    id: "USR-DRV-01",
    email: "ramesh.driver@routesphere.io",
    role: "DRIVER",
    driverId: "DRV-01",
    name: "Ramesh Kulkarni",
  },
  {
    id: "USR-WHS-01",
    email: "dock@routesphere.io",
    role: "WAREHOUSE",
    name: "Chakan Dock Ops",
  },
  {
    id: "USR-CST-01",
    email: "logistics@apexelectronics.com",
    role: "CUSTOMER",
    customerOrg: "Apex Electronics Ltd",
    name: "Apex Supply Chain Team",
  },
];

router.post("/login", (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signToken(user);
  return res.json({
    message: "Authenticated successfully",
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      customerOrg: user.customerOrg || null,
      driverId: user.driverId || null,
    },
  });
});

export default router;