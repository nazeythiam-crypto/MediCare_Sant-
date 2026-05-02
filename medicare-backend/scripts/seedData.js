const bcryptjs = require('bcryptjs');
const Sequelize = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql'
  }
);

(async () => {
  try {
    await sequelize.authenticate();
    console.log('\n✅ Connexion à la base établie\n');

    // Create structures first
    const structuresData = [
      { nom: 'Clinique Centrale', type: 'Clinique générale', adresse: 'Rue principale 123', telephone: '222-12-34-56' },
      { nom: 'Hôpital Régional', type: 'Hôpital', adresse: 'Avenue des Soins 456', telephone: '222-56-78-90' },
      { nom: 'Centre Médical Nord', type: 'Centre médical', adresse: 'Zone Nord 789', telephone: '222-98-76-54' }
    ];

    const structures = await sequelize.query(
      `INSERT INTO structures (nom, type, adresse, telephone, created_at) VALUES ${
        structuresData.map(s => 
          `('${s.nom}', '${s.type}', '${s.adresse}', '${s.telephone}', NOW())`
        ).join(', ')
      }`
    );
    console.log(`✅ ${structuresData.length} structures créées`);

    // Create doctors
    const doctorsData = [
      { nom: 'Bernard', prenom: 'Dr Abdoulaye', email: 'abdoulaye.bernard@clinic.mr', telephone: '222-34-56-78', structure_id: 1 },
      { nom: 'Sow', prenom: 'Dr Issa', email: 'issa.sow@clinic.mr', telephone: '222-45-67-89', structure_id: 1 },
      { nom: 'Mint', prenom: 'Dr Fatimata', email: 'fatimata.mint@clinic.mr', telephone: '222-56-78-90', structure_id: 2 },
      { nom: 'Diop', prenom: 'Dr Mohamed', email: 'mohamed.diop@clinic.mr', telephone: '222-67-89-01', structure_id: 2 }
    ];

    for (const doc of doctorsData) {
      const hashedPassword = await bcryptjs.hash('Doctor123!', 10);
      await sequelize.query(
        `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role, telephone, structure_id, created_at) 
         VALUES ('${doc.nom}', '${doc.prenom}', '${doc.email}', '${hashedPassword}', 'medecin', '${doc.telephone}', ${doc.structure_id}, NOW())`
      );
    }
    console.log(`✅ ${doctorsData.length} médecins créés`);

    const [medecinRows] = await sequelize.query(
      `SELECT id FROM utilisateurs WHERE role = 'medecin' ORDER BY id`
    );
    for (const row of medecinRows) {
      for (let jour = 1; jour <= 5; jour++) {
        await sequelize.query(
          `INSERT INTO medecin_disponibilites (medecin_id, jour_semaine, heure_debut, heure_fin) 
           VALUES (${row.id}, ${jour}, '08:00:00', '18:00:00')`
        );
      }
    }
    console.log(`✅ Disponibilités lun–ven 08h–18h pour ${medecinRows.length} médecin(s)`);

    // Create admin user
    const adminPassword = await bcryptjs.hash('Admin123!', 10);
    await sequelize.query(
      `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role, telephone, created_at) 
       VALUES ('Admin', 'Super', 'admin@clinic.mr', '${adminPassword}', 'admin', '222-00-00-00', NOW())`
    );
    console.log('✅ 1 admin créé');

    // Create personnel
    const personnelData = [
      { nom: 'Diallo', prenom: 'Mariam', email: 'mariam.diallo@clinic.mr', role: 'infirmier', structure_id: 1 },
      { nom: 'Ba', prenom: 'Osman', email: 'osman.ba@clinic.mr', role: 'infirmier', structure_id: 2 },
      { nom: 'Mint', prenom: 'Aissatou', email: 'aissatou.mint@clinic.mr', role: 'radiologue', structure_id: 1 },
      { nom: 'Sall', prenom: 'Ibrahima', email: 'ibrahima.sall@clinic.mr', role: 'laborantin', structure_id: 2 }
    ];

    for (const person of personnelData) {
      const hashedPassword = await bcryptjs.hash('Staff123!', 10);
      await sequelize.query(
        `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role, structure_id, created_at) 
         VALUES ('${person.nom}', '${person.prenom}', '${person.email}', '${hashedPassword}', '${person.role}', ${person.structure_id}, NOW())`
      );
    }
    console.log(`✅ ${personnelData.length} personnels créés`);

    // Create secretary
    const secretaryPassword = await bcryptjs.hash('Secretary123!', 10);
    await sequelize.query(
      `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role, structure_id, created_at) 
       VALUES ('Toure', 'Khadija', 'khadija.toure@clinic.mr', '${secretaryPassword}', 'secretaire', 1, NOW())`
    );
    console.log('✅ 1 secrétaire créée');

    console.log('\n' + '='.repeat(60));
    console.log('📋 DONNÉES DE TEST CRÉÉES AVEC SUCCÈS\n');
    console.log('🔑 IDENTIFIANTS DE TEST:\n');
    console.log('ADMIN:');
    console.log('  Email: admin@clinic.mr');
    console.log('  Mot de passe: Admin123!\n');
    console.log('MÉDECINS:');
    doctorsData.forEach(doc => {
      console.log(`  Email: ${doc.email}`);
      console.log(`  Mot de passe: Doctor123!`);
    });
    console.log('\nSECRÉTAIRE:');
    console.log('  Email: khadija.toure@clinic.mr');
    console.log('  Mot de passe: Secretary123!\n');
    console.log('PERSONNELS:');
    console.log('  Infirmier: mariam.diallo@clinic.mr / Staff123!');
    console.log('  Radiologue: aissatou.mint@clinic.mr / Staff123!');
    console.log('  Laborantin: ibrahima.sall@clinic.mr / Staff123!\n');
    console.log('='.repeat(60) + '\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err.message);
    console.error(err);
    process.exit(1);
  }
})();
