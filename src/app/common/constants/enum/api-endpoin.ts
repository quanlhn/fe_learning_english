const API_Prefix = {
    ACCOUNT : 'crm-api/account',
    USER : 'crm-api/user',
    DEVICES : 'crm-api/devices',
    ROLES: 'crm-api/roles'
}

export const WebEndPoints = {
    auth: {
        login:                `${API_Prefix.ACCOUNT}/login/phone_number`,
        verifyOtpLogin:       `${API_Prefix.USER}/\${userId}/opt_verify`,
        requestResetPassword: `${API_Prefix.ACCOUNT}/reset_password/otp`,
        verifyOtpReset:       `${API_Prefix.USER}/\${userId}/otp-verify`,
        resetPassword:        `${API_Prefix.USER}/\${userId}/reset-password`,
        logout:               `${API_Prefix.USER}/\${userId}/logout`,
        get_role:             `${API_Prefix.ROLES}` 
    },
} as const;

// Sử dụng:
WebEndPoints.auth.login;