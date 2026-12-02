import { TypesTraductions } from './es.js';

const en: TypesTraductions = {
  message: {
    error_unexpected: 'An unexpected error has occurred',
    success: 'Request Successful!',
    create_user: { success: "We're glad you joined!" },
    user_information: { invalid_token: 'Your session has expired ' },
    authorization_incorrect: 'Login to continue.',
    pay: {
      amount_is_too_much: 'Spend amount exceeds your available balance',
    },
    delete_movement: {
      can_not_remove:
        'You cannot delete this movement because your negative balance would remain',
    },
    login: {
      wrong_data: 'Email or password was not correct',
    },
    sign_up: {
      user_exist:
        'There is already an account associated with this email or document',
    },
    forgot_password: {
      check_your_email:
        'Check your email to continue with the password recovery process',
      title_email: 'Password recovery instructions',
      success_update_password: 'Password updated successfully',
      passwords_do_not_match: 'Passwords do not match',
      expired_token: 'Expired token you must request again to recover password',
    },
  },
  chef: {
    image_required: 'An image is required (field "image").',
    invalid_image_type: 'Only JPG, PNG or WEBP images are allowed.',
    image_too_large: 'The image must be 4 MB or smaller.',
    message_too_long: 'The message must be 500 characters or fewer.',
    rate_limited: 'Too many requests, try again in an hour.',
    agent_error: 'The chef could not process the image.',
    message_or_image_required: 'Send a message, an image, or both.',
    invalid_thread_id: 'The threadId must be a valid UUID.',
    invalid_request: 'The request is not valid, check the sent fields.',
  },
};

export default en;
