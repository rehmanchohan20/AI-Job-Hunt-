import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AuthenticatedUser } from "../../../common/types/authenticated-user";
import { PrismaService } from "../../../prisma/prisma.service";

type JwtPayload = {
  sub: string;
  email: string;
  role: "ADMIN" | "USER";
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>("JWT_ACCESS_SECRET", "dev-access-secret")
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true }
    });
    if (!user) {
      throw new UnauthorizedException("Authenticated user no longer exists.");
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role
    };
  }
}
