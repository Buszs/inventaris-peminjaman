import jwt from 'jsonwebtoken'; 

const SECRET = 'SECRET_INVENTARIS_APP';

export function generateToken(payload: any) {
    return jwt.sign(payload, SECRET, {
        expiresIn: '1d'
    })
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET);
}