-- ============================================================
-- Promover usuário para Admin
-- Execute no Supabase SQL Editor após criar a conta
-- ============================================================

-- Substitua pelo seu email:
UPDATE profiles
SET role = 'admin'
WHERE email = 'seu@email.com';

-- Verificar se funcionou:
SELECT id, full_name, email, role, created_at
FROM profiles
WHERE email = 'seu@email.com';
