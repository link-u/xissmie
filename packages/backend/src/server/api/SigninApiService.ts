/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { AuthenticationResponseJSON } from '@simplewebauthn/server';
import { DI } from '@/di-symbols.js';
import type { Config } from '@/config.js';
import { bindThis } from '@/decorators.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

/**
 * Xissmie のログインは Xfolio が持つワンタイムトークン (`login-with-token`) のみ。
 * Misskey 標準の ID/PASS ログイン (`/api/signin-flow`) は画面を消しても直接叩けるため、ここで拒否する。
 * パスワード照合より前に返すので、ユーザーの有無や 2FA 状態も漏らさない。
 */
export const PASSWORD_SIGNIN_DISABLED_ERROR = {
	message: 'Password sign-in is disabled. Use a one-time login token.',
	code: 'PASSWORD_SIGNIN_DISABLED',
	id: '8c0543d5-2d6c-447b-9b5c-98bd1fef1009',
} as const;

@Injectable()
export class SigninApiService {
	constructor(
		@Inject(DI.config)
		private config: Config,
	) {
	}

	@bindThis
	public async signin(
		_request: FastifyRequest<{
			Body: {
				username: string;
				password?: string;
				token?: string;
				credential?: AuthenticationResponseJSON;
				'hcaptcha-response'?: string;
				'g-recaptcha-response'?: string;
				'turnstile-response'?: string;
				'm-captcha-response'?: string;
				'testcaptcha-response'?: string;
			};
		}>,
		reply: FastifyReply,
	) {
		reply.header('Access-Control-Allow-Origin', this.config.url);
		reply.header('Access-Control-Allow-Credentials', 'true');
		reply.code(403);
		return {
			error: PASSWORD_SIGNIN_DISABLED_ERROR,
		};
	}
}
