import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, Card, notification } from 'antd';

const Login = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);

  const onFinish = (values) => {
    setLoading(true);
    
    // Simple authentication check (you can replace with API call)
    setTimeout(() => {
      if (values.username && values.password) {
        // Store user info
        const userData = {
          username: values.username,
          rememberMe: values.remember
        };
        
        if (values.remember) {
          localStorage.setItem('userData', JSON.stringify(userData));
        } else {
          sessionStorage.setItem('userData', JSON.stringify(userData));
        }
        
        notification.success({
          message: 'Login Success',
          description: 'Welcome to Roll Management System',
          placement: 'topRight'
        });
        onLogin(userData);
      } else {
        notification.error({
          message: 'Login Failed',
          description: 'Please enter valid credentials',
          placement: 'topRight'
        });
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div style={{
      height: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0
    }}>
      <div style={{
        display: 'flex',
        width: '100%',
        maxWidth: '1100px',
        gap: '60px',
        alignItems: 'center'
      }}>
        {/* Left Side - Branding */}
        <div style={{ flex: 1, color: 'white' }}>
          <h1 style={{ 
            fontSize: '44px', 
            fontWeight: '700', 
            margin: '0 0 10px 0',
            color: 'white',
            letterSpacing: '1px'
          }}>
            Roll Management System
          </h1>
          <p style={{ 
            fontSize: '17px', 
            fontWeight: '300',
            margin: 0,
            lineHeight: '1.4'
          }}>
            Manage your rolling operations efficiently and effectively
          </p>
        </div>

        {/* Right Side - Login Form */}
        <div style={{ flex: '0 0 400px' }}>
          <Card 
            style={{ 
              borderRadius: '0',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04), inset 0 2px 0 0 rgba(255, 255, 255, 0.1)',
              padding: '32px',
              border: '2px solid #d1d5db',
              background: 'linear-gradient(to bottom, #ffffff 0%, #f9fafb 100%)'
            }}
          >
            <div style={{ 
              marginBottom: '32px'
            }}>
              <h2 style={{ 
                margin: 0, 
                fontSize: '22px', 
                fontWeight: '600',
                color: '#1f2937'
              }}>
                Login
              </h2>
            </div>

            <Form
              name="login"
              initialValues={{ remember: true }}
              onFinish={onFinish}
            >
              <div style={{ marginBottom: '8px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#4b5563'
                }}>
                  <span style={{ color: '#ef4444', marginRight: '4px' }}>*</span>
                  Username
                </label>
                <Form.Item
                  name="username"
                  rules={[{ required: true, message: 'Please input your Username!' }]}
                  style={{ marginBottom: 0 }}
                >
                  <Input 
                    placeholder="" 
                    style={{ 
                      height: '36px',
                      borderRadius: '0',
                      fontSize: '14px',
                      border: '1px solid #d1d5db',
                      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.04)'
                    }}
                  />
                </Form.Item>
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#4b5563'
                }}>
                  <span style={{ color: '#ef4444', marginRight: '4px' }}>*</span>
                  Password
                </label>
                <Form.Item
                  name="password"
                  rules={[{ required: true, message: 'Please input your Password!' }]}
                  style={{ marginBottom: 0 }}
                >
                  <Input.Password
                    placeholder=""
                    style={{ 
                      height: '36px',
                      borderRadius: '0',
                      fontSize: '14px',
                      border: '2px solid #d1d5db',
                      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.04)'
                    }}
                  />
                </Form.Item>
              </div>

              <Form.Item name="remember" valuePropName="checked" style={{ marginTop: '16px', marginBottom: '24px' }}>
                <Checkbox style={{ color: '#4b5563', fontSize: '14px' }}>Remember me</Checkbox>
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={loading}
                  block
                  style={{
                    height: '40px',
                    borderRadius: '0',
                    fontSize: '15px',
                    fontWeight: '600',
                    border: '1px solid #059669',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04), inset 0 1px 0 0 rgba(255, 255, 255, 0.2)'
                  }}
                  className="action-button-green"
                >
                  Login
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
