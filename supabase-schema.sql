-- ============================================
-- Hub Síndicos - Schema do Banco de Dados
-- ============================================

-- Extensão para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABELA: salas
-- ============================================
CREATE TABLE IF NOT EXISTS salas (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nome TEXT NOT NULL,
  capacidade INTEGER NOT NULL DEFAULT 10,
  descricao TEXT,
  recursos TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo')),
  imagem_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABELA: agendamentos
-- ============================================
CREATE TABLE IF NOT EXISTS agendamentos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sala_id UUID NOT NULL REFERENCES salas(id) ON DELETE CASCADE,
  nome_solicitante TEXT NOT NULL,
  email_solicitante TEXT NOT NULL,
  telefone_solicitante TEXT NOT NULL,
  titulo_evento TEXT NOT NULL,
  descricao_evento TEXT,
  data_inicio TIMESTAMPTZ NOT NULL,
  data_fim TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'confirmado', 'cancelado', 'recusado')),
  observacoes_moderador TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT data_valida CHECK (data_fim > data_inicio)
);

-- ============================================
-- FUNÇÃO: verificar conflito de agendamento
-- Inclui 30 minutos de buffer após cada agendamento
-- ============================================
CREATE OR REPLACE FUNCTION verificar_conflito_agendamento(
  p_sala_id UUID,
  p_data_inicio TIMESTAMPTZ,
  p_data_fim TIMESTAMPTZ,
  p_exclude_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  buffer_inicio TIMESTAMPTZ;
  buffer_fim TIMESTAMPTZ;
BEGIN
  -- A janela bloqueada = início até fim + 30 min buffer
  -- Novo agendamento não pode começar antes de fim+30min de existente
  -- Nem terminar depois do início de existente

  RETURN EXISTS (
    SELECT 1 FROM agendamentos
    WHERE sala_id = p_sala_id
      AND status IN ('pendente', 'confirmado')
      AND (p_exclude_id IS NULL OR id != p_exclude_id)
      AND (
        -- Novo agendamento sobrepõe existente (com buffer de 30min após existente)
        p_data_inicio < (data_fim + INTERVAL '30 minutes')
        AND p_data_fim > data_inicio
      )
  );
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNÇÃO: atualizar updated_at automaticamente
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_agendamentos_updated_at
  BEFORE UPDATE ON agendamentos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE salas ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;

-- Salas: leitura pública, escrita apenas autenticados
CREATE POLICY "salas_select_public" ON salas FOR SELECT USING (true);
CREATE POLICY "salas_insert_auth" ON salas FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "salas_update_auth" ON salas FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "salas_delete_auth" ON salas FOR DELETE USING (auth.role() = 'authenticated');

-- Agendamentos: leitura pública, inserção pública, atualização apenas moderadores
CREATE POLICY "agendamentos_select_public" ON agendamentos FOR SELECT USING (true);
CREATE POLICY "agendamentos_insert_public" ON agendamentos FOR INSERT WITH CHECK (true);
CREATE POLICY "agendamentos_update_auth" ON agendamentos FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "agendamentos_delete_auth" ON agendamentos FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================
-- DADOS INICIAIS: Salas do Hub
-- ============================================
INSERT INTO salas (nome, capacidade, descricao, recursos, status) VALUES
(
  'Sala de Reuniões A',
  12,
  'Sala equipada para reuniões executivas e apresentações corporativas.',
  ARRAY['Projetor', 'TV 65"', 'Videoconferência', 'Wi-Fi', 'Ar-condicionado', 'Quadro branco'],
  'ativo'
),
(
  'Auditório Principal',
  80,
  'Espaço amplo para palestras, treinamentos e eventos corporativos.',
  ARRAY['Palco', 'Sistema de som', 'Projetor 4K', 'Microfone sem fio', 'Câmera de gravação', 'Wi-Fi', 'Ar-condicionado'],
  'ativo'
),
(
  'Sala de Treinamento B',
  25,
  'Sala configurada para workshops e treinamentos com computadores individuais.',
  ARRAY['15 Computadores', 'Lousa digital', 'Wi-Fi', 'Ar-condicionado', 'Impressora'],
  'ativo'
),
(
  'Sala de Co-working',
  20,
  'Espaço colaborativo para reuniões informais e trabalho em equipe.',
  ARRAY['Mesas modulares', 'Wi-Fi', 'TV 55"', 'Café/Água', 'Ar-condicionado'],
  'ativo'
);
