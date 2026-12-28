// Settings for the Lantern Pass. Both values are public and safe to publish: the database rules decide who can read what.
// While url or key is empty, sign-in and premium are off, and the free rewards still work.
window.LAMPLIGHT={
  url:'',   // Supabase project address, like https://abcd.supabase.co
  key:'',   // Supabase publishable key. Never the secret key.
  price:''  // the words on the button, like $4.99. Must match the price in Stripe.
};
