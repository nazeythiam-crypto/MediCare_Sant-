/**
 * Fonctions de validation pour l'API Healthcare Pro
 */

// Validation email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validation password strength
const validatePasswordStrength = (password) => {
  if (!password || password.length < 8) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins 8 caractères' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins une lettre minuscule' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins une lettre majuscule' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins un chiffre' };
  }
  return { valid: true, message: 'Mot de passe valide' };
};

// Validation numero telephone
const isValidPhoneNumber = (phone) => {
  if (!phone) return true; // optionnel
  const phoneRegex = /^[0-9\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 9;
};

// Validation role
const isValidRole = (role) => {
  const validRoles = ['admin', 'responsable', 'medecin', 'infirmier', 'radiologue', 'laborantin', 'secretaire', 'patient'];
  return validRoles.includes(role);
};

// Validation registration input
const validateRegistration = (data) => {
  const errors = [];

  if (!data.nom || data.nom.trim().length === 0) {
    errors.push('Le nom est requis');
  }
  if (!data.prenom || data.prenom.trim().length === 0) {
    errors.push('Le prénom est requis');
  }
  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Email invalide');
  }
  if (!data.mot_de_passe) {
    errors.push('Le mot de passe est requis');
  } else {
    const pwdValidation = validatePasswordStrength(data.mot_de_passe);
    if (!pwdValidation.valid) {
      errors.push(pwdValidation.message);
    }
  }
  if (!data.role || !isValidRole(data.role)) {
    errors.push('Rôle invalide');
  }
  if (data.telephone && !isValidPhoneNumber(data.telephone)) {
    errors.push('Numéro de téléphone invalide');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
};

// Validation login input
const validateLogin = (data) => {
  const errors = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Email invalide');
  }
  if (!data.mot_de_passe) {
    errors.push('Le mot de passe est requis');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
};

// Validation patient input
const validatePatientData = (data) => {
  const errors = [];

  if (!data.nom || data.nom.trim().length === 0) {
    errors.push('Nom requis');
  }
  if (!data.prenom || data.prenom.trim().length === 0) {
    errors.push('Prénom requis');
  }
  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Email invalide');
  }
  if (data.date_naissance && isNaN(new Date(data.date_naissance))) {
    errors.push('Date de naissance invalide');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
};

module.exports = {
  isValidEmail,
  validatePasswordStrength,
  isValidPhoneNumber,
  isValidRole,
  validateRegistration,
  validateLogin,
  validatePatientData
};
