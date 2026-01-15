import React, { useState, useEffect, use } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Modal,
    TextInput, Alert, ActivityIndicator, Dimensions,
    ToastAndroid
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import CountryPicker from 'react-native-country-picker-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendOtpfun, resendOtpApi, verifyOtpApi, submitUserApi, UpdateUser } from '../services/api'


const { width, height } = Dimensions.get('window')
const ProfileScreen = ({ navigation }) => {
    const [user, setUser] = useState(null);

    const [editVisible, setEditVisible] = useState(false);
    const [editData, setEditData] = useState(user);
    const [phoneLoginVisible, setPhoneLoginVisible] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');

    const [countryCode, setCountryCode] = useState('IN');
    const [callingCode, setCallingCode] = useState('91');
    const [showCountryPicker, setShowCountryPicker] = useState(false);

    const [getOtpDisabled, setGetOtpDisabled] = useState(false);
    const [timer, setTimer] = useState(0);
    const [showResend, setShowResend] = useState(false);

    const [resendCount, setResendCount] = useState(0);
    const [limitReached, setLimitReached] = useState(false);
    const [limitExpiry, setLimitExpiry] = useState(null);

    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        image: null,
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [showProfileSetup, setShowProfileSetup] = useState(false);

    const openEdit = () => {
        setEditData(user);
        setEditVisible(true);
    };

    const saveEdit = async () => {
        try {
            // 1. Update UI immediately
            setUser(editData);
            setEditVisible(false);
            const userId = editData._id;
            const payload = {
                name: editData.name,
                email: editData.email,
                image: editData.image,
                address: editData.address,
            };
            const response = await UpdateUser(userId, payload);
            if (response.status === 200) {
                const updatedUser = response.data;
                // 3. Update local state
                setUser(updatedUser);
                // 4. Overwrite the same AsyncStorage key
                await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
                ToastAndroid.show('Profile updated successfully', ToastAndroid.SHORT);
            } else {
                Alert.alert('Error', response.data.message || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Update error:', error.response?.data || error.message);
            Alert.alert('Error', 'Something went wrong while updating profile');
        }
    };


    useEffect(() => {

        const loadLimitData = async () => {
            const storedCount = await AsyncStorage.getItem('resendCount');
            const storedExpiry = await AsyncStorage.getItem('limitExpiry');
            const stored = await AsyncStorage.getItem("userData");
            if (stored) {
                setUser(JSON.parse(stored));
            }
            if (storedCount) setResendCount(parseInt(storedCount));
            if (storedExpiry) {
                const expiry = parseInt(storedExpiry);
                if (Date.now() < expiry) {
                    setLimitReached(true);
                    setLimitExpiry(expiry);
                } else {
                    // Reset after expiry
                    setResendCount(0);
                    setLimitReached(false);
                    setLimitExpiry(null);
                    await AsyncStorage.removeItem('resendCount');
                    await AsyncStorage.removeItem('limitExpiry');
                }
            }
        };
        loadLimitData();
    }, []);

    const sendOtp = async () => {
        const fullNumber = `+${callingCode}${phoneNumber}`;
        let expectedLength = 10;
        if (callingCode === '91')
            expectedLength = 10;
        else if (callingCode === '1')
            expectedLength = 10;
        else if (callingCode === '44')
            expectedLength = 10;

        if (phoneNumber.length !== expectedLength) {
            Alert.alert('Invalid Number', `Phone number must be ${expectedLength} digits for +${callingCode}`);
            return;
        }
        try {
            const response = await sendOtpfun(fullNumber)
            if (response.status === 200 && response.data.message === 'OTP sent successfully') {
                setGetOtpDisabled(true);
                setTimer(30);
                setShowResend(false);
                const interval = setInterval(() => {
                    setTimer((prev) => {
                        if
                            (prev <= 1) {
                            clearInterval(interval);
                            setShowResend(true);
                            setGetOtpDisabled(false);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);

            }
            else { Alert.alert('Error', 'Failed to send OTP'); }
        }
        catch (error) {
            console.error(error);
            Alert.alert('Error', 'Something went wrong while sending OTP, Try after sometime');
        }
    };


    const handleResendOtp = async () => {
        if (limitReached) {
            return;
        }

        try {
            const fullNumber = `+${callingCode}${phoneNumber}`;
            console.log('called', limitExpiry, resendCount)

            const response = await resendOtpApi(fullNumber);
            console.log(response, 'ress')
            if (response.status === 200 && response.data.message === 'OTP resent successfully') {
                const newCount = resendCount + 1;
                setResendCount(newCount);
                setGetOtpDisabled(true);
                setShowResend(false);
                setTimer(30);
                await AsyncStorage.setItem('resendCount', newCount.toString());
                const interval = setInterval(() => {
                    setTimer((prev) => {
                        if (prev <= 1) {
                            clearInterval(interval);
                            setShowResend(true);
                            setGetOtpDisabled(false);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            } else {
                Alert.alert('Error', 'Failed to resend OTP');
            }
            if (newCount >= 3) {
                const expiry = Date.now() + 24 * 60 * 60 * 1000;
                setLimitReached(true); setLimitExpiry(expiry);
                await AsyncStorage.setItem('limitExpiry', expiry.toString());
            }

        } catch (error) {
            Alert.alert('Error', 'Something went wrong while resending OTP');
            console.log(error)
        }
    };


    const handleVerifyOtp = async () => {
        if (otp.length != 6) {
            Alert.alert("Please enter a six digit otp!")
            return
        }
        setLoading(true);
        try {
            const response = await verifyOtpApi(otp);
            setTimeout(() => {
                setLoading(false);
                // Wrong OTP case (FastAPI returns 404 or 406)
                if (response.status === 404) {
                    Alert.alert(response.data.message || "Please enter the right OTP");
                }
                // Expired OTP case
                else if (response.status === 406) {
                    Alert.alert(response.data.message || "OTP expired, please resend");
                }
                // Success case
                else if (
                    response.status === 200 &&
                    response.data.message === "OTP verified successfully"
                ) {
                    setShowProfileSetup(true);
                    setPhoneLoginVisible(false);
                }
                else {
                    Alert.alert(response.data.message || "Invalid OTP");
                }
            }, 1500);
        } catch (error) {
            setLoading(false);
            Alert.alert("Error", "Something went wrong while verifying OTP");
            console.error(error);
        }
    };

    const handleSubmit = async () => {
        try {
            // 1. Validate phone number
            // 2. Prepare payload
            const payload = {
                phone: `+${callingCode}${phoneNumber}`,
                name: profileData.name,
                email: profileData.email,
                profile_image_url: profileData.image,
                address: profileData.address
            };
            // 3. Call API
            const response = await submitUserApi(payload);
            if (response.status === 201) {
                const userData = response.data;
                await AsyncStorage.setItem('userData', JSON.stringify(userData));
                Alert.alert('Success', 'Profile submitted successfully');
                console.log('Stored user data:', userData);
                setUser(userData);
                setShowProfileSetup(false);
            }
            else {

                Alert.alert('Error', response.data.message || 'Failed to submit profile');
            }

        } catch (error) {
            console.error('Submit error:', error);
            Alert.alert('Error', 'Something went wrong while submitting profile');
        }
    };

    const handleLogout = async () => {
        try {
            setUser(null);
            await AsyncStorage.clear();
            setShowProfileSetup(false);
            console.log("Logged out and cleared storage");
        }
        catch (error) {
            console.error("Error clearing AsyncStorage:", error);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile</Text>
            </View>

            {/* Edit Profile Modal */}
            <Modal visible={editVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>Edit Profile</Text>

                        <TextInput
                            style={styles.input}
                            value={editData?.name || ""}
                            onChangeText={(t) => setEditData({ ...editData, name: t })}

                            placeholder="Name"
                        />
                        <TextInput
                            style={styles.input}
                            value={editData?.email || ""}
                            onChangeText={(t) => setEditData({ ...editData, email: t })}
                            placeholder="Email"
                        />
                        <TextInput
                            style={styles.input}
                            value={editData?.phone || ""}
                            onChangeText={(t) => setEditData({ ...editData, phone: t })}
                            placeholder="Phone"
                            maxLength={13}
                        />
                        <TextInput
                            style={styles.input}
                            value={editData?.address || ""}
                            onChangeText={(t) => setEditData({ ...editData, address: t })}
                            placeholder="Address"
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.btn, { backgroundColor: '#ccc' }]}
                                onPress={() => setEditVisible(false)}
                            >
                                <Text style={styles.btnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.btn, { backgroundColor: '#007AFF' }]}
                                onPress={saveEdit}
                            >
                                <Text style={styles.btnText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>


            <ScrollView contentContainerStyle={styles.scroll}>
                {loading ? (
                    <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 20 }} />
                ) : showProfileSetup ? (
                    // 🔹 Profile setup page only
                    <View style={{ justifyContent: 'center', alignItems: 'center', marginHorizontal: 10 }}>
                        <Text style={styles.modalTitle}>Complete Your Profile</Text>

                        {/* Upload Image */}
                        <Image source={require("../assets/dummy.png")} style={styles.profileImage} />
                        <TouchableOpacity style={styles.plusButton} onPress={() => console.log('handlupload')}>
                            <Icon name="add" size={24} color="white" />
                        </TouchableOpacity>

                        {/* Name */}
                        <TextInput
                            style={{
                                backgroundColor: 'white', elevation: 10, borderWidth: 1,
                                paddingStart: 13, fontWeight: "bold", width: width * 0.7, borderRadius: 14
                            }}
                            value={profileData.name}
                            onChangeText={(t) => setProfileData({ ...profileData, name: t })}
                            placeholder="Full Name"
                        />

                        {/* Email */}
                        <TextInput
                            style={{
                                backgroundColor: 'white', elevation: 10, borderWidth: 1,
                                paddingStart: 13, fontWeight: "bold", width: width * 0.7, borderRadius: 14,
                                marginTop: 15
                            }}
                            value={profileData.email}
                            onChangeText={(t) => setProfileData({ ...profileData, email: t })}
                            placeholder="Email"
                            keyboardType="email-address"
                        />

                        {/* address */}

                        <TextInput
                            style={{
                                backgroundColor: 'white', elevation: 10, borderWidth: 1,
                                paddingStart: 13, fontWeight: "bold", width: width * 0.7, borderRadius: 14,
                                marginTop: 15
                            }}
                            value={profileData.email}
                            onChangeText={(t) => setProfileData({ ...profileData, email: t })}
                            placeholder="Address"
                            keyboardType="default"
                        />


                        {/* Submit */}
                        <TouchableOpacity
                            style={{
                                backgroundColor: '#34A853', marginTop: height * 0.02,
                                paddingHorizontal: width * 0.2,
                                paddingVertical: height * 0.01,
                                borderRadius: 15,
                                elevation: 10
                            }}
                            onPress={handleSubmit}
                        >
                            <Text style={[styles.btnText, { fontWeight: 'bold', fontSize: 20 }]}>Submit</Text>
                        </TouchableOpacity>
                    </View>
                ) : user ? (
                    <View style={styles.profileCard}>
                        <Image source={require('../assets/dummy.png')} style={styles.avatar} />
                        <Text style={styles.name}>{user.name}</Text>
                        <Text style={styles.email}>{user.email}</Text>

                        <TouchableOpacity style={styles.editBtn} onPress={openEdit}>
                            <Icon name="create-outline" size={20} color="#007AFF" />
                        </TouchableOpacity>

                        <View style={styles.details}>
                            <Text style={styles.detailText}>Phone: {user.phone}</Text>
                            <Text style={styles.detailText}>Address: {user.address}</Text>
                        </View>

                        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                            <Text style={styles.logoutText}>Logout</Text>
                        </TouchableOpacity>
                    </View>
                ) : phoneLoginVisible ? (
                    // 🔹 Phone login form
                    <View style={styles.phoneLoginBox}>
                        <Text style={styles.modalTitle}>Enter Mobile Number</Text>

                        {/* Country Picker */}
                        <View style={styles.countryRow}>
                            {/* Country Picker with arrow */}
                            <TouchableOpacity
                                style={styles.countrySelector}
                                onPress={() => setShowCountryPicker(true)} // control modal manually
                            >
                                <CountryPicker
                                    countryCode={countryCode}
                                    withFlag
                                    withEmoji
                                    withCallingCode
                                    visible={showCountryPicker}
                                    onClose={() => setShowCountryPicker(false)}
                                    onSelect={(country) => {
                                        setCountryCode(country.cca2);
                                        setCallingCode(country.callingCode[0]);
                                        setShowCountryPicker(false);
                                    }}
                                />
                                <Text style={styles.callingCode}>+{callingCode}</Text>
                                <Icon name="chevron-down" size={18} color="#333" style={{ marginLeft: 4 }} />
                            </TouchableOpacity>

                            {/* Phone Input */}
                            <TextInput
                                style={styles.phoneInput}
                                value={phoneNumber}
                                onChangeText={setPhoneNumber}
                                placeholder="Enter phone number"
                                keyboardType="phone-pad"
                                maxLength={10}
                            />
                        </View>

                        {limitReached ? (
                            <Text style={{ textAlign: 'center', marginVertical: 10, color: 'red' }}>
                                You can only resend OTP 3 times in 24 hours. Please try again later.
                            </Text>
                        ) : (
                            <>
                                <TouchableOpacity
                                    style={[
                                        styles.btn,
                                        { backgroundColor: getOtpDisabled ? '#ccc' : showResend ? '#FF9500' : '#007AFF' },
                                    ]}
                                    onPress={showResend ? handleResendOtp : sendOtp}
                                    disabled={getOtpDisabled}
                                >
                                    <Text style={styles.btnText}>
                                        {showResend ? 'Resend OTP' : 'Get OTP'}
                                    </Text>
                                </TouchableOpacity>

                                {getOtpDisabled && !showResend && (
                                    <Text style={{ textAlign: 'center', marginBottom: 10 }}>
                                        Resend available in {timer}s
                                    </Text>
                                )}
                            </>
                        )}
                        <TextInput
                            style={[styles.input, { marginTop: 10 }]}
                            value={otp}
                            onChangeText={setOtp}
                            placeholder="Enter OTP"
                            keyboardType="numeric"
                            maxLength={6}
                        />

                        <TouchableOpacity
                            style={[styles.btn, { backgroundColor: '#34A853', justifyContent: 'center', alignItems: 'center' }]}
                            onPress={handleVerifyOtp}
                        >
                            <Text style={styles.btnText}>Verify & Login</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={{ marginTop: 15, justifyContent: 'center', alignItems: 'center' }} onPress={() => setPhoneLoginVisible(false)}>
                            <Text style={styles.skipText}>Back to other login options</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    // 🔹 Default logged-out view
                    <View style={styles.loginCard}>
                        <Image source={require('../assets/dummy.png')} style={styles.illustration} />
                        <Text style={styles.welcomeText}>Log in to access your profile</Text>

                        <TouchableOpacity
                            style={[styles.socialBtn, { backgroundColor: '#34A853' }]}
                            onPress={() => setPhoneLoginVisible(true)}
                        >
                            <Icon name="call" size={20} color="#fff" />
                            <Text style={styles.btnText}>Login with Phone</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#1877F2' }]}>
                            <Icon name="logo-facebook" size={20} color="#fff" />
                            <Text style={styles.btnText}>Login with Facebook</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#fff', borderWidth: 1 }]}>
                            <Icon name="logo-google" size={20} color="#000" />
                            <Text style={[styles.btnText, { color: '#000' }]}>Login with Google</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#D93025' }]}>
                            <Icon name="mail" size={20} color="#fff" />
                            <Text style={styles.btnText}>Login with Gmail</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 13 }}>
                            <Text style={styles.skipText}>Continue as Guest</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    profileImage: { marginTop: 1, width: width * 0.24, height: height * 0.123, borderRadius: 60, borderWidth: 2, borderColor: "#ccc", marginBottom: height * 0.03 },
    plusButton: {
        position: "absolute",
        top: height * 0.145,
        right: width * 0.41,
        backgroundColor: "green",
        borderRadius: 20,
        padding: 6, elevation: 3,
    },
    countryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },

    countrySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        marginRight: 8,
    },

    callingCode: {
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 6,
    },

    phoneInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        fontWeight: 'bold'
    },


    profileCard: {
        backgroundColor: '#fff', borderRadius: 12, padding: 20, alignItems: 'center', elevation: 4,
    }, avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 12 },
    name: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
    email: { fontSize: 14, color: '#666' },
    editBtn: { position: 'absolute', top: 16, right: 16 },
    details: { marginTop: 16, width: '100%' },
    detailText: { fontSize: 14, color: '#333', marginBottom: 6 },
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)', },
    modalBox: { width: '85%', backgroundColor: '#fff', borderRadius: 12, padding: 20, },
    modalTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
    input: { borderWidth: 1, fontWeight: 'bold', borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 12 },
    modalActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
    btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, marginLeft: 8, justifyContent: 'center', alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: '600' },

    container: { flex: 1, backgroundColor: '#f2f6ff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#007AFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 12,
    },
    scroll: { padding: 16 },
    profileCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 4,
    },
    avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 12 },
    name: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
    email: { fontSize: 14, color: '#666' },
    editBtn: { position: 'absolute', top: 16, right: 16 },
    details: { marginTop: 16, width: '100%' },
    detailText: { fontSize: 14, color: '#333', marginBottom: 6 },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 20,
        width: '100%',
    },
    actionItem: { alignItems: 'center' },
    actionLabel: { fontSize: 12, marginTop: 4 },
    logoutBtn: {
        marginTop: 24,
        backgroundColor: '#FF3B30',
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 20,
    },
    logoutText: { color: '#fff', fontWeight: '600' },
    loginCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 4,
    },
    illustration: { width: 200, height: 120, marginBottom: 16 },
    welcomeText: { fontSize: 16, fontWeight: '500', marginBottom: 20 },
    socialBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 12,
        width: '100%',
        justifyContent: 'center',
    },
    btnText: { color: '#fff', marginLeft: 8, fontWeight: '600' },
    skipText: { marginTop: 0, fontSize: 14, color: '#666' },
});

export default ProfileScreen;
