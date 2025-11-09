// import { getServerSession } from '#auth';
// import { errors } from '../variables/errors';

export default eventHandler(async (event) => {
  console.log(getRequestURL(event).pathname);
  // if (!getRequestURL(event).pathname.startsWith('/public')) {
  //   const session = await getServerSession(event);
  //   if (!session) throw errors.Unauthorized;
  // }
});
