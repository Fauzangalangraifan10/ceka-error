const Auth = {
    _TOKEN_KEY: 'story_app_token',
  
    login(token) {
      localStorage.setItem(this._TOKEN_KEY, token);
    },
  
    logout() {
      localStorage.removeItem(this._TOKEN_KEY);
    },
  
    getToken() {
      return localStorage.getItem(this._TOKEN_KEY);
    },
  
    isUserLoggedIn() {
      return !!this.getToken();
    },
  };
  
  export default Auth;