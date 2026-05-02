const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

async function addStructureIdToTables() {
    try {
        console.log('Starting database migration: Adding structure_id to analyses, imageries, and constantes_infirmieres tables...');

        // Add structure_id to analyses table
        await sequelize.query(`
            ALTER TABLE analyses
            ADD COLUMN structure_id INT NOT NULL AFTER medecin_id,
            ADD INDEX idx_structure_analyse (structure_id),
            ADD CONSTRAINT analyses_ibfk_3 FOREIGN KEY (structure_id) REFERENCES structures(id) ON DELETE CASCADE
        `);
        console.log('✓ Added structure_id to analyses table');

        // Add structure_id to imageries table
        await sequelize.query(`
            ALTER TABLE imageries
            ADD COLUMN structure_id INT NOT NULL AFTER medecin_id,
            ADD INDEX idx_structure_imagerie (structure_id),
            ADD CONSTRAINT imageries_ibfk_3 FOREIGN KEY (structure_id) REFERENCES structures(id) ON DELETE CASCADE
        `);
        console.log('✓ Added structure_id to imageries table');

        // Add structure_id to constantes_infirmieres table
        await sequelize.query(`
            ALTER TABLE constantes_infirmieres
            ADD COLUMN structure_id INT NOT NULL AFTER infirmier_id,
            ADD INDEX idx_structure_constante (structure_id),
            ADD CONSTRAINT constantes_infirmieres_ibfk_3 FOREIGN KEY (structure_id) REFERENCES structures(id) ON DELETE CASCADE
        `);
        console.log('✓ Added structure_id to constantes_infirmieres table');

        console.log('Migration completed successfully!');

    } catch (error) {
        console.error('Migration failed:', error);
        throw error;
    }
}

// Run the migration
if (require.main === module) {
    addStructureIdToTables()
        .then(() => {
            console.log('Migration script completed.');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Migration script failed:', error);
            process.exit(1);
        });
}

module.exports = addStructureIdToTables;