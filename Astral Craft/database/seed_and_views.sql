USE astralcraft_store;

INSERT IGNORE INTO packages (id, category, title, price, command_template) VALUES
('nova-perma', 'rangos', 'RANGO NOVA [PERMA]', 4.00, 'lp user {player} parent set nova'),
('eclipse-perma', 'rangos', 'RANGO ECLIPSE [PERMA]', 12.00, 'lp user {player} parent set eclipse'),
('astral-plus-perma', 'rangos', 'RANGO ASTRAL+ [PERMA]', 30.00, 'lp user {player} parent set astralplus'),
('pack-llaves-cosmicas', 'llaves', 'X5 LLAVES CÓSMICAS', 9.50, 'crates give {player} cosmica 5'),
('astral-coins-1000', 'coins', '1,000 ASTRAL COINS', 8.00, 'astralcoins give {player} 1000'),
('unban-global', 'unbans', 'DESBANEO GLOBAL', 15.00, 'unban {player}');

CREATE OR REPLACE VIEW top_donors_view AS
SELECT nickname, edition, total_spent
FROM players
ORDER BY total_spent DESC
LIMIT 10;