import React, { useMemo, useState } from "react";
import {
  Box,
  Stack,
  Typography,
  TextField,
  MenuItem,
  InputAdornment,
  Button,
  IconButton,
  Avatar,
  Chip,
  Divider,
  Drawer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";


const BRAND = "#16a34a";
const BRAND_DARK = "#15803d";
const BRAND_SOFT = "#dcfce7";

/* ---- 1. field config drives the entire form ----
   type: "text" | "email" | "tel" | "number" | "select" | "textarea"
   Add a new field here and it appears in the drawer automatically. */
const LEAD_FIELDS = [
  { name: "name", label: "Full name", type: "text", required: true, span: 2 },
  { name: "email", label: "Email", type: "email", required: true, span: 2 },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "company", label: "Company", type: "text" },
  {
    name: "source",
    label: "Source",
    type: "select",
    options: ["Website", "Referral", "Cold Call", "Event", "Social Media"],
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"],
  },
  { name: "value", label: "Deal value ($)", type: "number" },
  { name: "notes", label: "Notes", type: "textarea", span: 2 },
];

const STATUS_TABS = ["All", "New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];

const STATUS_COLOR = {
  New: { bg: "#EFF6FF", fg: "#1D4ED8" },
  Contacted: { bg: "#FEF9C3", fg: "#A16207" },
  Qualified: { bg: BRAND_SOFT, fg: BRAND_DARK },
  Proposal: { bg: "#F3E8FF", fg: "#7E22CE" },
  Won: { bg: BRAND_SOFT, fg: BRAND_DARK },
  Lost: { bg: "#FEE2E2", fg: "#B91C1C" },
};

const SEED_LEADS = [
  { id: 1, name: "Aarthi Ramesh", email: "aarthi@brightpath.io", phone: "+91 98765 43210", company: "BrightPath", source: "Website", status: "Qualified", value: 24000, notes: "" },
  { id: 2, name: "Karthik S", email: "karthik@zenova.com", phone: "+91 91234 56780", company: "Zenova", source: "Referral", status: "New", value: 8000, notes: "" },
  { id: 3, name: "Priya Natarajan", email: "priya@loopcart.in", phone: "+91 90000 11122", company: "LoopCart", source: "Event", status: "Contacted", value: 15500, notes: "" },
  { id: 4, name: "Vignesh Kumar", email: "vignesh@fintrail.co", phone: "+91 99887 66554", company: "FinTrail", source: "Cold Call", status: "Proposal", value: 42000, notes: "" },
  { id: 5, name: "Divya Sundaram", email: "divya@nestcare.io", phone: "+91 93456 78901", company: "NestCare", source: "Social Media", status: "Won", value: 31000, notes: "" },
  { id: 6, name: "Manoj Pillai", email: "manoj@urbannext.com", phone: "+91 97654 32109", company: "UrbanNext", source: "Website", status: "Lost", value: 6000, notes: "" },
];

const EMPTY_LEAD = LEAD_FIELDS.reduce((acc, f) => {
  acc[f.name] = f.type === "select" ? f.options[0] : "";
  return acc;
}, {});

function initials(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
}

const fieldSx = {
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BRAND },
  "& .MuiInputLabel-root.Mui-focused": { color: BRAND },
};

/* ---- 2. generic renderer: one field config -> one MUI input ---- */
function DynamicForm({ fields, values, errors, onChange, disabled = false }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 2,
      }}
    >
      {fields.map((f) => {
        const commonProps = {
          key: f.name,
          label: f.label,
          value: values[f.name] ?? "",
          onChange: (e) => onChange(f.name, e.target.value),
          fullWidth: true,
          size: "small",
          disabled,
          required: !!f.required,
          error: !!errors[f.name],
          helperText: errors[f.name] || " ",
          sx: { ...fieldSx, gridColumn: f.span === 2 ? "span 2" : "span 1" },
        };

        if (f.type === "select") {
          return (
            <TextField {...commonProps} select>
              {f.options.map((opt) => (
                <MenuItem key={opt} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </TextField>
          );
        }

        if (f.type === "textarea") {
          return <TextField {...commonProps} multiline minRows={3} />;
        }

        return <TextField {...commonProps} type={f.type} />;
      })}
    </Box>
  );
}

/* ---- 3. drawer wrapping the dynamic form (add / edit / view) ---- */
function LeadDrawer({ mode, lead, onClose, onSubmit }) {
  const isView = mode === "view";
  const [values, setValues] = useState(mode === "edit" && lead ? { ...lead } : EMPTY_LEAD);
  const [errors, setErrors] = useState({});

  function handleChange(name, value) {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  }

  function validate() {
    const next = {};
    LEAD_FIELDS.forEach((f) => {
      if (f.required && !String(values[f.name] || "").trim()) {
        next[f.name] = `${f.label} is required`;
      }
    });
    if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) {
      next.email = "Enter a valid email";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    onSubmit(values);
  }

  const title = mode === "add" ? "Add lead" : mode === "edit" ? "Edit lead" : "Lead details";

  return (
    <Drawer anchor="right" open onClose={onClose}>
      <Box sx={{ width: { xs: "100vw", sm: 460 }, height: "100%", display: "flex", flexDirection: "column" }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, py: 2.5, borderBottom: "1px solid #ececec" }}>
          <Box>
            <Typography sx={{ fontSize: 16, fontWeight: 700, color: "#111" }}>{title}</Typography>
            {lead && <Typography sx={{ fontSize: 12.5, color: "#888" }}>{lead.email}</Typography>}
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>

        <Box sx={{ px: 3, py: 3, flex: 1, overflowY: "auto" }}>
          {isView ? (
            <Stack spacing={2.5}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ bgcolor: BRAND, width: 46, height: 46, fontSize: 16, fontWeight: 700 }}>
                  {initials(lead.name)}
                </Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{lead.name}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: "#888" }}>{lead.company}</Typography>
                </Box>
              </Stack>
              <Divider />
              {LEAD_FIELDS.filter((f) => f.name !== "name").map((f) => (
                <Stack key={f.name} direction="row" justifyContent="space-between">
                  <Typography sx={{ fontSize: 12.5, color: "#888" }}>{f.label}</Typography>
                  {f.name === "status" ? (
                    <Chip
                      label={lead.status}
                      size="small"
                      sx={{
                        bgcolor: STATUS_COLOR[lead.status]?.bg,
                        color: STATUS_COLOR[lead.status]?.fg,
                        fontWeight: 600,
                        fontSize: 12,
                      }}
                    />
                  ) : (
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#111" }}>
                      {f.name === "value" ? `$${Number(lead.value || 0).toLocaleString()}` : lead[f.name] || "—"}
                    </Typography>
                  )}
                </Stack>
              ))}
            </Stack>
          ) : (
            <DynamicForm fields={LEAD_FIELDS} values={values} errors={errors} onChange={handleChange} />
          )}
        </Box>

        {!isView && (
          <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ px: 3, py: 2, borderTop: "1px solid #ececec" }}>
            <Button onClick={onClose} sx={{ color: "#666", textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              sx={{ textTransform: "none", bgcolor: BRAND, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: "none" }}
            >
              {mode === "add" ? "Add lead" : "Save changes"}
            </Button>
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

/* ---- 4. leads page ---- */
export default function Leads({ title = "Leads" }) {
  const [leads, setLeads] = useState(SEED_LEADS);
  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState("All");
  const [drawer, setDrawer] = useState({ open: false, mode: null, lead: null });

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const q = query.toLowerCase();
      const matchesQuery =
        l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q) || l.company.toLowerCase().includes(q);
      const matchesStatus = statusTab === "All" || l.status === statusTab;
      return matchesQuery && matchesStatus;
    });
  }, [leads, query, statusTab]);

  function openAdd() {
    setDrawer({ open: true, mode: "add", lead: null });
  }
  function openEdit(lead) {
    setDrawer({ open: true, mode: "edit", lead });
  }
  function openView(lead) {
    setDrawer({ open: true, mode: "view", lead });
  }
  function closeDrawer() {
    setDrawer({ open: false, mode: null, lead: null });
  }

  function handleSubmit(values) {
    if (drawer.mode === "add") {
      const nextId = leads.length ? Math.max(...leads.map((l) => l.id)) + 1 : 1;
      setLeads((prev) => [...prev, { id: nextId, ...values }]);
    } else if (drawer.mode === "edit" && drawer.lead) {
      setLeads((prev) => prev.map((l) => (l.id === drawer.lead.id ? { ...l, ...values } : l)));
    }
    closeDrawer();
  }

  return (
    <Box sx={{ p: 3, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{ mb: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 20, fontWeight: 700, color: "#111" }}>{title}</Typography>
          <Typography sx={{ fontSize: 13, color: "#888", mt: 0.3 }}>
            {filtered.length} of {leads.length} leads
          </Typography>
        </Box>
        <Button
          onClick={openAdd}
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ textTransform: "none", bgcolor: BRAND, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: "none", borderRadius: 2 }}
        >
          Add lead
        </Button>
      </Stack>

      {/* controls */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Search by name, email, or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ ...fieldSx, flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: "#999" }} />
              </InputAdornment>
            ),
          }}
        />
        <Stack direction="row" spacing={0.75} flexWrap="wrap">
          {STATUS_TABS.map((s) => (
            <Chip
              key={s}
              label={s}
              onClick={() => setStatusTab(s)}
              sx={{
                fontWeight: 600,
                fontSize: 12.5,
                bgcolor: statusTab === s ? BRAND : "#fff",
                color: statusTab === s ? "#fff" : "#555",
                border: `1px solid ${statusTab === s ? BRAND : "#e0e0e0"}`,
                "&:hover": { bgcolor: statusTab === s ? BRAND_DARK : "#f5f5f5" },
              }}
            />
          ))}
        </Stack>
      </Stack>

      {/* table */}
      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: "#ececec" }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "#fafafa" }}>
              <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#666" }}>Lead</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#666" }}>Company</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#666" }}>Source</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#666" }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#666" }} align="right">Value</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#666" }} align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((l) => (
              <TableRow key={l.id} hover sx={{ "&:last-child td": { borderBottom: 0 } }}>
                <TableCell>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ cursor: "pointer" }} onClick={() => openView(l)}>
                    <Avatar sx={{ bgcolor: BRAND, width: 32, height: 32, fontSize: 12, fontWeight: 700 }}>
                      {initials(l.name)}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#111" }}>{l.name}</Typography>
                      <Typography sx={{ fontSize: 12, color: "#888" }}>{l.email}</Typography>
                    </Box>
                  </Stack>
                </TableCell>
                <TableCell sx={{ fontSize: 13, color: "#444" }}>{l.company}</TableCell>
                <TableCell sx={{ fontSize: 13, color: "#444" }}>{l.source}</TableCell>
                <TableCell>
                  <Chip
                    label={l.status}
                    size="small"
                    sx={{ bgcolor: STATUS_COLOR[l.status]?.bg, color: STATUS_COLOR[l.status]?.fg, fontWeight: 600, fontSize: 12 }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ fontSize: 13, fontWeight: 600, color: "#111" }}>
                  ${Number(l.value || 0).toLocaleString()}
                </TableCell>
                <TableCell align="right">
                  <Button size="small" sx={{ textTransform: "none", color: "#666", minWidth: 0 }} onClick={() => openView(l)}>
                    View
                  </Button>
                  <Button size="small" sx={{ textTransform: "none", color: BRAND_DARK, minWidth: 0 }} onClick={() => openEdit(l)}>
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: "#888", fontSize: 13 }}>
                  No leads match "{query}".
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {drawer.open && (
        <LeadDrawer mode={drawer.mode} lead={drawer.lead} onClose={closeDrawer} onSubmit={handleSubmit} />
      )}
    </Box>
  );
}