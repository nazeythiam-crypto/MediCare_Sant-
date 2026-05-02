const axios = require('axios');

async function testRegister() {
  try {
    console.log('Testing registration...');
    const response = await axios.post('http://localhost:5000/api/auth/register', {
      nom: 'Dupont',
      prenom: 'Jean',
      email: 'jean.dupont@example.com',
      mot_de_passe: 'password123',
      role: 'patient',
      telephone: '0123456789'
    });
    console.log('✅ Registration successful:', response.data);
  } catch (error) {
    console.error('❌ Registration error:', error.response?.data || error.message);
  }
}

testRegister();
