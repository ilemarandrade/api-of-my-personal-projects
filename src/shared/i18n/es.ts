export type TypesTraductions = {
  [key: string]: string | TypesTraductions;
};

const es: TypesTraductions = {
  message: {
    error_unexpected: 'Ha ocurrido un error inesperado',
    success: 'Solicitud Exitosa!',
    create_user: { success: 'Estamos alegres que te hayas unido!' },
    user_information: { invalid_token: 'Tu sesión ha expirado ' },
    authorization_incorrect: 'Inicia sesión para continuar.',
    pay: {
      amount_is_too_much: 'El monto de gasto excede su saldo disponible',
    },
    delete_movement: {
      can_not_remove:
        'No puedes eliminar este movimiento porque quedaria tu saldo negativo',
    },
    login: {
      wrong_data: 'El email o la contraseña no son correctos',
    },
    sign_up: {
      user_exist:
        'Ya existe una cuenta asociada a este correo electrónico o documento',
    },
    forgot_password: {
      check_your_email:
        'Revisa tu correo electrónico para continuar con el proceso de recuperación de contraseña',
      title_email: 'Instrucciones para recuperación de contraseña',
      success_update_password: 'Contraseña actualizada con éxito',
      passwords_do_not_match: 'Contraseñas no coinciden',
      expired_token:
        'Token expirado debes solicitar de nuevo recuperar contraseña',
    },
  },
  chef: {
    image_required: 'Se requiere una imagen (campo "image").',
    invalid_image_type: 'Solo se permiten imágenes JPG, PNG o WEBP.',
    image_too_large: 'La imagen debe pesar 4 MB o menos.',
    message_too_long: 'El mensaje debe tener 500 caracteres o menos.',
    rate_limited: 'Demasiadas solicitudes, intenta de nuevo en una hora.',
    agent_error: 'El chef no pudo procesar la imagen.',
    message_or_image_required: 'Envía un mensaje, una imagen o ambos.',
    invalid_thread_id: 'El threadId debe ser un UUID válido.',
    invalid_request: 'La solicitud no es válida, revisa los campos enviados.',
  },
};

export default es;
