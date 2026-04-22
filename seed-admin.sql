INSERT INTO "users" (
  "firstName", "lastName", "email", "password",
  "role", "area", "isActive", "createdAt", "updatedAt"
) VALUES (
  'Admin', 'IKServices', 'admin@ikservices.com.co',
  '$2b$10$qDRcqm5kE3wiJK8O5ASj2uor6aOLsAqHqxRkNj.qlnFptdG2y8D8m',
  'SUPER_ADMIN', 'COMMERCIAL', true, NOW(), NOW()
) ON CONFLICT (email) DO NOTHING;
