import jwt from 'jsonwebtoken';

export interface JwtPayload {
  id: number;
  email?: string;
  username?: string;
  [key: string]: any;
}

export function getToken(req: Request): { user: JwtPayload } | { error: string } {
  const authHeader = req.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: 'Token no provisto' };
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

    if (!decoded.id) {
      return { error: 'ID de usuario no encontrado en el token' };
    }

    return { user: decoded };
  } catch (error) {
    return { error: 'Token inválido' };
  }
}
