// lib/auth/withAuth.ts
import { getToken } from '@/lib/getToken';


export function withAuth(handler: (user: any, req: Request) => Promise<Response>) {
  return async function (req: Request): Promise<Response> {
    const authResult = await getToken(req);

    if ('error' in authResult) {
      return new Response(
        JSON.stringify({ error: authResult.error }),
        {
          status: 401,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return handler(authResult.user, req);
  };
}
