import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Types } from 'mongoose';

export const GetUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => { // 👈 CAMBIAMOS el tipo de retorno a string
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // ✅ Devolvemos el ID como texto, sin cambiar tu lógica ni romper nada más
    if (user?._id instanceof Types.ObjectId) {
      return user._id.toString();
    }

    // Si viene como payload del token (no del modelo de usuario)
    return user?.sub || null;
  },
);