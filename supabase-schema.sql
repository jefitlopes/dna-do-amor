-- ============================================================
-- DNA DO AMOR — Schema do Banco de Dados
-- Execute este SQL no Supabase SQL Editor
-- ============================================================

-- Tipos enumerados
CREATE TYPE user_role AS ENUM ('admin', 'celebrante', 'noivo');
CREATE TYPE subscription_status AS ENUM ('trial', 'active', 'inactive', 'cancelled');
CREATE TYPE couple_status AS ENUM ('pendente', 'formulario_enviado', 'formulario_respondido', 'analise_pendente', 'analise_pronta', 'relatorio_entregue');
CREATE TYPE analysis_status AS ENUM ('rascunho', 'aprovado', 'publicado');

-- ============================================================
-- PERFIS (estende auth.users do Supabase)
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'celebrante',
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PLANOS DE ASSINATURA
-- ============================================================
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price_brl DECIMAL(10,2) NOT NULL DEFAULT 0,
  max_couples INTEGER NOT NULL DEFAULT 5,
  features JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Planos iniciais
INSERT INTO plans (name, description, price_brl, max_couples, features) VALUES
('Gratuito', 'Para experimentar a metodologia', 0, 2, '["2 casais por mês", "Relatório básico"]'),
('Essencial', 'Para celebrantes iniciantes', 49.90, 10, '["10 casais por mês", "Relatório completo", "Suporte por email"]'),
('Profissional', 'Para celebrantes experientes', 97.90, 50, '["50 casais por mês", "Relatório completo", "IA aprimorada", "Suporte prioritário"]'),
('Ilimitado', 'Para agências e grandes celebrantes', 197.90, -1, '["Casais ilimitados", "Relatório completo", "IA aprimorada", "Suporte prioritário", "White label"]');

-- ============================================================
-- ASSINATURAS DOS CELEBRANTES
-- ============================================================
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  celebrant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES plans(id),
  status subscription_status NOT NULL DEFAULT 'trial',
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CASAIS (criados pelos celebrantes)
-- ============================================================
CREATE TABLE couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  celebrant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  partner1_name TEXT NOT NULL,
  partner2_name TEXT NOT NULL,
  partner1_email TEXT,
  partner2_email TEXT,
  wedding_date DATE,
  access_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  status couple_status NOT NULL DEFAULT 'pendente',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- RESPOSTAS DA JORNADA (Formulário 1 — 5 Traços, 13 perguntas)
-- ============================================================
CREATE TABLE jornada_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  -- Traço 1 — As Origens da Nossa História
  traco1_q1 TEXT, -- Como os caminhos de vocês se encontraram?
  traco1_q2 TEXT, -- Qual foi a primeira impressão?
  traco1_q3 TEXT, -- Em que momento perceberam que poderia ser diferente?
  -- Traço 2 — Os Alicerces da Nossa Relação
  traco2_q1 TEXT, -- Qual sentimento faz o coração desta relação pulsar mais forte?
  traco2_q2 TEXT, -- Qual valor vocês consideram inegociável?
  traco2_q3 TEXT, -- O que faz vocês continuarem se escolhendo?
  -- Traço 3 — As Memórias que Nos Formaram
  traco3_q1 TEXT, -- Qual memória gostariam de reviver?
  traco3_q2 TEXT, -- Qual acontecimento não pode ficar de fora da história?
  -- Traço 4 — Como Esta História Nos Transformou
  traco4_q1 TEXT, -- De que forma esta história ajudou vocês a crescer?
  traco4_q2 TEXT, -- Qual foi o aprendizado mais bonito?
  traco4_q3 TEXT, -- Se resumida em uma única frase, qual seria?
  -- Traço 5 — A História que Ainda Queremos Escrever
  traco5_q1 TEXT, -- O que mais desejam construir juntos?
  traco5_q2 TEXT, -- O que gostariam que permanecesse igual?
  traco5_q3 TEXT, -- Qual fio de ouro nunca gostariam que fosse perdido?
  traco5_q4 TEXT, -- Qual marca querem deixar no mundo?
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- RESPOSTAS DO FEEDBACK DA JORNADA (Formulário 2 — 10 perguntas)
-- ============================================================
CREATE TABLE feedback_jornada_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  -- Pergunta 1: Responderam juntos?
  responderam_juntos TEXT,
  -- Pergunta 2: Quanto tempo levaram?
  tempo_conclusao TEXT,
  -- Pergunta 3: Qual Traço mais despertou reflexão?
  traco_mais_reflexao TEXT,
  -- Pergunta 4: Qual pergunta mais marcou?
  pergunta_marcante TEXT,
  -- Pergunta 5: Alguma pergunta gerou dificuldade?
  dificuldade TEXT,
  -- Pergunta 6: Em algum momento pareceu cansativo?
  pareceu_cansativo TEXT,
  -- Pergunta 7: Como avaliam a experiência? (1-5)
  avaliacao_experiencia INTEGER CHECK (avaliacao_experiencia BETWEEN 1 AND 5),
  -- Pergunta 8: Em que medida ajudou a enxergar a história? (1-5)
  ajudou_enxergar INTEGER CHECK (ajudou_enxergar BETWEEN 1 AND 5),
  -- Pergunta 9: O que mais gostaram?
  o_que_gostaram TEXT,
  -- Pergunta 10: O que podemos melhorar?
  o_que_melhorar TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ANÁLISES DNA (geradas pela IA, editadas pelo celebrante)
-- ============================================================
CREATE TABLE dna_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  celebrant_id UUID NOT NULL REFERENCES profiles(id),
  status analysis_status NOT NULL DEFAULT 'rascunho',
  -- Componentes do DNA
  nome_dna TEXT,
  frase_essencial TEXT,
  -- Os 5 Traços narrativos
  traco1_misterio TEXT,
  traco2_revelacao TEXT,
  traco3_reconhecimento TEXT,
  traco4_fio_de_ouro TEXT,
  traco5_veredito TEXT,
  -- Palavra do Reconhecimento e Fio de Ouro
  palavra_reconhecimento TEXT,
  nome_fio_de_ouro TEXT,
  -- Arquétipos
  arquetipo_predominante TEXT,
  arquetipo_complementar TEXT,
  arquetipo_de_uniao TEXT,
  -- Dados técnicos
  raw_ai_output JSONB,
  celebrant_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  approved_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- FEEDBACK DO RELATÓRIO DNA (após leitura — 5 perguntas)
-- ============================================================
CREATE TABLE feedback_dna_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  -- Pergunta 1: Autenticidade (1-5)
  autenticidade INTEGER CHECK (autenticidade BETWEEN 1 AND 5),
  -- Pergunta 2: Trecho de reconhecimento
  trecho_reconhecimento TEXT,
  -- Pergunta 3: Perceberam algo novo?
  percebeu_algo_novo TEXT,
  -- Pergunta 4: Principal descoberta
  principal_descoberta TEXT,
  -- Pergunta 5: Como se sentem
  como_se_sentem TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE jornada_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_jornada_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE dna_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_dna_responses ENABLE ROW LEVEL SECURITY;

-- Profiles: usuário vê apenas o próprio perfil; admin vê todos
CREATE POLICY "Perfil próprio" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Admin vê todos os perfis" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Plans: todos podem ler; só admin edita
CREATE POLICY "Planos visíveis para todos" ON plans FOR SELECT USING (TRUE);
CREATE POLICY "Admin gerencia planos" ON plans FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Subscriptions: celebrante vê a própria; admin vê todas
CREATE POLICY "Celebrante vê própria assinatura" ON subscriptions FOR SELECT USING (celebrant_id = auth.uid());
CREATE POLICY "Admin gerencia assinaturas" ON subscriptions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Couples: celebrante vê seus próprios casais; admin vê todos
CREATE POLICY "Celebrante gerencia seus casais" ON couples FOR ALL USING (celebrant_id = auth.uid());
CREATE POLICY "Admin vê todos os casais" ON couples FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Jornada responses: celebrante do casal + admin
CREATE POLICY "Celebrante vê respostas dos seus casais" ON jornada_responses FOR ALL USING (
  EXISTS (SELECT 1 FROM couples WHERE couples.id = jornada_responses.couple_id AND couples.celebrant_id = auth.uid())
  OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
-- Noivos podem inserir via token (via service role na API route)
CREATE POLICY "Inserção pública de jornada" ON jornada_responses FOR INSERT WITH CHECK (TRUE);

-- DNA analyses: celebrante do casal + admin
CREATE POLICY "Celebrante gerencia análises dos seus casais" ON dna_analyses FOR ALL USING (
  celebrant_id = auth.uid()
  OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Feedback responses: inserção pública (via token), leitura restrita
CREATE POLICY "Inserção pública de feedback jornada" ON feedback_jornada_responses FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Celebrante lê feedback dos seus casais" ON feedback_jornada_responses FOR SELECT USING (
  EXISTS (SELECT 1 FROM couples WHERE couples.id = feedback_jornada_responses.couple_id AND couples.celebrant_id = auth.uid())
  OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Inserção pública de feedback DNA" ON feedback_dna_responses FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Celebrante lê feedback DNA dos seus casais" ON feedback_dna_responses FOR SELECT USING (
  EXISTS (SELECT 1 FROM couples WHERE couples.id = feedback_dna_responses.couple_id AND couples.celebrant_id = auth.uid())
  OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================
-- TRIGGERS — atualiza updated_at automaticamente
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER subscriptions_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER couples_updated_at BEFORE UPDATE ON couples FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER dna_analyses_updated_at BEFORE UPDATE ON dna_analyses FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- FUNÇÃO — cria perfil automaticamente ao registrar usuário
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'celebrante')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
