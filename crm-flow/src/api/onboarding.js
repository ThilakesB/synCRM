import api from "./api";

// GET /api/onboarding/check-domain/:domainId
export const checkDomainAvailability = async (domainId) => {
  const res = await api.get(`/onboarding/check-domain/${domainId}`);
  return res.data; // { success, available }
};

// POST /api/onboarding/register
export const submitOnboarding = async ({ form, branchType, branches }) => {
  const payload = {
    fullName: form.fullName,
    email: form.email,
    phone: form.phone,
    password: form.password,
    domainId: form.domainId,
    companyName: form.companyName,
    orgSize: form.orgSize,
    branchType,
    website: form.website,
    industry: form.industry,
    address: form.address,
    gst: form.gst,
    description: form.description,
    branches: branchType === "multiple" ? branches.map(({ name, location, contact }) => ({ name, location, contact })) : [],
  };

  const res = await api.post("/onboarding/register", payload);
  return res.data; // { success, token, organization, user }
};

// POST /api/auth/login
export const login = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data; // { success, token, user }
};