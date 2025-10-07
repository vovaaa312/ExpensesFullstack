import { useEffect, useState } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import { profileService } from '../services/profileService';
import { jwtService } from '../services/jwtService';

const ProfilePage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [currentUsername, setCurrentUsername] = useState('');
    const [currentEmail, setCurrentEmail] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Функция для загрузки данных пользователя
    const fetchUserData = async () => {
        try {
            const userData = await jwtService.extractByToken(); // Используем новый метод
            setCurrentUsername(userData.username || '');
            setCurrentEmail(userData.email || '');
        } catch (err) {
            setError('Failed to fetch user data');
        }
    };

    useEffect(() => {
        fetchUserData();
    }, []); // Вызываем при монтировании компонента

    const handleUpdate = async (type: 'username' | 'email' | 'password') => {
        setError(null);
        setSuccess(null);
        try {
            if (type === 'username') {
                await profileService.updateUsername(username);
                setCurrentUsername(username); // Обновляем отображаемое имя
                setUsername(''); // Очищаем поле ввода
            } else if (type === 'email') {
                await profileService.updateEmail(email);
                setCurrentEmail(email); // Обновляем отображаемый email
                setEmail(''); // Очищаем поле ввода
            } else if (type === 'password') {
                await profileService.updatePassword(password);
                setPassword(''); // Очищаем поле ввода
            }
            setSuccess('Data updated successfully');
            await fetchUserData(); // Перезагружаем данные после обновления
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update');
        }
    };

    return (
        <Container className="mt-5">
            <h1>Profile</h1>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            <Form>
                <Form.Group className="mb-3">
                    <Form.Label>Username: {currentUsername}</Form.Label>
                    <div className="d-flex align-items-center">
                        <Form.Control
                            type="text"
                            placeholder="Enter new username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{ height: '38px', flex: 1 }}
                        />
                        <Button
                            className="ms-2"
                            onClick={() => handleUpdate('username')}
                            style={{ height: '38px', padding: '0 16px' }}
                        >
                            Update
                        </Button>
                    </div>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Email: {currentEmail}</Form.Label>
                    <div className="d-flex align-items-center">
                        <Form.Control
                            type="email"
                            placeholder="Enter new email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{ height: '38px', flex: 1 }}
                        />
                        <Button
                            className="ms-2"
                            onClick={() => handleUpdate('email')}
                            style={{ height: '38px', padding: '0 16px' }}
                        >
                            Update
                        </Button>
                    </div>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <div className="d-flex align-items-center">
                        <Form.Control
                            type="password"
                            placeholder="Enter new password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ height: '38px', flex: 1 }}
                        />
                        <Button
                            className="ms-2"
                            onClick={() => handleUpdate('password')}
                            style={{ height: '38px', padding: '0 16px' }}
                        >
                            Update
                        </Button>
                    </div>
                </Form.Group>
            </Form>
        </Container>
    );
};

export default ProfilePage;